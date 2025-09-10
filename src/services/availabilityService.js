// src/services/availabilityService.js

// Availability and calendar integration service
class AvailabilityService {
    constructor() {
        this.photographerCalendars = new Map();
        this.bookings = new Map();
        this.availabilityCache = new Map();
        this.cacheExpiry = 5 * 60 * 1000; // 5 minutes
        this.initializeMockData();
    }

  // Simple availability check used by orchestrator: returns true if any slots exist
  async checkPhotographerAvailability(photographerId, date, sessionType, duration = 120) {
      try {
          // Default to a 2-hour block if duration not specified; sessionType can be used later
          const slots = await this.getAvailableSlots(photographerId, date, duration);
          return { available: Array.isArray(slots) && slots.length > 0, slots };
      } catch (error) {
          console.error('Error in checkPhotographerAvailability:', error);
          return { available: false, error: error.message };
      }
  }

    // Initialize mock calendar data
    initializeMockData() {
        const photographers = ['phot_001', 'phot_002', 'phot_003'];

        photographers.forEach(photographerId => {
            // Initialize calendar for each photographer
            this.photographerCalendars.set(photographerId, {
                workingHours: {
                    monday: { start: '09:00', end: '18:00', available: true },
                    tuesday: { start: '09:00', end: '18:00', available: true },
                    wednesday: { start: '09:00', end: '18:00', available: true },
                    thursday: { start: '09:00', end: '18:00', available: true },
                    friday: { start: '09:00', end: '18:00', available: true },
                    saturday: { start: '10:00', end: '16:00', available: true },
                    sunday: { start: '10:00', end: '16:00', available: false }
                },
                blockedDates: [], // Dates when photographer is unavailable
                timeZone: 'Europe/London',
                bufferTime: 30, // minutes between bookings
                maxHoursPerDay: 8,
                preferredBreakTime: 60 // minutes for lunch break
            });

            // Initialize some mock bookings
            this.bookings.set(photographerId, [
                {
                    id: `booking_${photographerId}_001`,
                    date: this.getNextWeekDate(),
                    startTime: '10:00',
                    endTime: '14:00',
                    type: 'wedding',
                    clientName: 'Mock Client',
                    status: 'confirmed'
                }
            ]);
        });
    }

    // Check real-time availability for a specific date and time
    async checkAvailability(photographerId, date, startTime, duration = 120) {
        try {
            console.log(`Checking availability for ${photographerId} on ${date} at ${startTime}`);

            const calendar = this.photographerCalendars.get(photographerId);
            if (!calendar) {
                throw new Error('Photographer calendar not found');
            }

            const dayOfWeek = new Date(date).toLocaleString('en-US', { weekday: 'long' }).toLowerCase();
            const workingHours = calendar.workingHours[dayOfWeek];

            // Check if photographer works on this day
            if (!workingHours || !workingHours.available) {
                return {
                    available: false,
                    reason: 'Photographer does not work on this day',
                    alternativeDates: this.findAlternativeDates(photographerId, date, duration)
                };
            }

            // Check if date is blocked
            if (calendar.blockedDates.includes(date)) {
                return {
                    available: false,
                    reason: 'Date is blocked/unavailable',
                    alternativeDates: this.findAlternativeDates(photographerId, date, duration)
                };
            }

            // Check working hours
            const requestedStart = this.parseTime(startTime);
            const requestedEnd = requestedStart + (duration * 60 * 1000); // Convert minutes to milliseconds
            const workStart = this.parseTime(workingHours.start);
            const workEnd = this.parseTime(workingHours.end);

            if (requestedStart < workStart || requestedEnd > workEnd) {
                return {
                    available: false,
                    reason: `Requested time (${startTime}) is outside working hours (${workingHours.start} - ${workingHours.end})`,
                    workingHours: workingHours
                };
            }

            // Check for booking conflicts
            const existingBookings = this.bookings.get(photographerId) || [];
            const conflict = existingBookings.find(booking => {
                if (booking.date !== date || booking.status === 'cancelled') return false;

                const bookingStart = this.parseTime(booking.startTime);
                const bookingEnd = this.parseTime(booking.endTime);

                // Check for overlap with buffer time
                const bufferMs = calendar.bufferTime * 60 * 1000;
                return (requestedStart < bookingEnd + bufferMs) && (requestedEnd > bookingStart - bufferMs);
            });

            if (conflict) {
                return {
                    available: false,
                    reason: 'Time slot conflicts with existing booking',
                    conflict: {
                        startTime: conflict.startTime,
                        endTime: conflict.endTime,
                        type: conflict.type
                    },
                    alternativeSlots: this.findAlternativeSlots(photographerId, date, duration)
                };
            }

            // Check daily hours limit
            const dayBookings = existingBookings.filter(b => b.date === date && b.status === 'confirmed');
            const totalHours = dayBookings.reduce((total, booking) => {
                const start = this.parseTime(booking.startTime);
                const end = this.parseTime(booking.endTime);
                return total + ((end - start) / (60 * 60 * 1000)); // Convert to hours
            }, duration / 60); // Add requested duration

            if (totalHours > calendar.maxHoursPerDay) {
                return {
                    available: false,
                    reason: `Exceeds maximum daily hours limit (${calendar.maxHoursPerDay}h)`,
                    currentHours: totalHours - (duration / 60),
                    maxHours: calendar.maxHoursPerDay
                };
            }

            // All checks passed
            return {
                available: true,
                photographerId,
                date,
                startTime,
                duration,
                endTime: this.formatTime(requestedEnd),
                workingHours: workingHours,
                timeZone: calendar.timeZone
            };

        } catch (error) {
            console.error('Error checking availability:', error);
            return {
                available: false,
                error: error.message
            };
        }
    }

    // Get available time slots for a specific date
  async getAvailableSlots(photographerId, date, duration = 120) {
        try {
            const calendar = this.photographerCalendars.get(photographerId);
            if (!calendar) {
                throw new Error('Photographer calendar not found');
            }

            const dayOfWeek = new Date(date).toLocaleLowerCase('en-US', { weekday: 'long' });
            const workingHours = calendar.workingHours[dayOfWeek];

            if (!workingHours || !workingHours.available) {
                return [];
            }

            const slots = [];
            const workStart = this.parseTime(workingHours.start);
            const workEnd = this.parseTime(workingHours.end);
            const slotDuration = duration * 60 * 1000; // Convert to milliseconds
            const bufferTime = calendar.bufferTime * 60 * 1000;

            // Generate 30-minute intervals
            for (let time = workStart; time <= workEnd - slotDuration; time += 30 * 60 * 1000) {
                const slotEnd = time + slotDuration;

                // Check for conflicts with existing bookings
                const existingBookings = this.bookings.get(photographerId) || [];
                const hasConflict = existingBookings.some(booking => {
                    if (booking.date !== date || booking.status === 'cancelled') return false;

                    const bookingStart = this.parseTime(booking.startTime);
                    const bookingEnd = this.parseTime(booking.endTime);

                    return (time < bookingEnd + bufferTime) && (slotEnd > bookingStart - bufferTime);
                });

                if (!hasConflict) {
                    slots.push({
                        startTime: this.formatTime(time),
                        endTime: this.formatTime(slotEnd),
                        available: true
                    });
                }
            }

            return slots;

        } catch (error) {
            console.error('Error getting available slots:', error);
            return [];
        }
    }

    // Book a time slot
    async bookTimeSlot(photographerId, bookingDetails) {
        try {
            console.log('Booking time slot:', bookingDetails);

            const { date, startTime, duration, clientName, clientEmail, type, notes } = bookingDetails;

            // First check availability
            const availability = await this.checkAvailability(photographerId, date, startTime, duration);

            if (!availability.available) {
                throw new Error(availability.reason || 'Time slot not available');
            }

            // Create booking
            const booking = {
                id: `booking_${photographerId}_${Date.now()}`,
                photographerId,
                date,
                startTime,
                endTime: availability.endTime,
                duration,
                clientName,
                clientEmail,
                type,
                notes,
                status: 'pending',
                createdAt: new Date().toISOString(),
                calendar: availability
            };

            // Add to bookings
            const photographerBookings = this.bookings.get(photographerId) || [];
            photographerBookings.push(booking);
            this.bookings.set(photographerId, photographerBookings);

            // Clear availability cache for this date
            this.clearAvailabilityCache(photographerId, date);

            // In real implementation, this would trigger calendar sync
            console.log('Booking created:', booking.id);

            return {
                success: true,
                booking,
                confirmation: {
                    message: `Booking confirmed for ${date} at ${startTime}`,
                    bookingId: booking.id,
                    photographerId,
                    details: bookingDetails
                }
            };

        } catch (error) {
            console.error('Error booking time slot:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Get photographer's schedule for a date range
    async getSchedule(photographerId, startDate, endDate) {
        try {
            const schedule = [];
            let currentDate = new Date(startDate);

            while (currentDate <= new Date(endDate)) {
                const dateStr = currentDate.toISOString().split('T')[0];
                const dayOfWeek = currentDate.toLocaleString('en-US', { weekday: 'long' }).toLowerCase();

                const calendar = this.photographerCalendars.get(photographerId);
                const workingHours = calendar?.workingHours[dayOfWeek];

                const daySchedule = {
                    date: dateStr,
                    dayOfWeek,
                    available: workingHours?.available || false,
                    workingHours: workingHours,
                    bookings: (this.bookings.get(photographerId) || [])
                        .filter(booking => booking.date === dateStr && booking.status === 'confirmed')
                };

                schedule.push(daySchedule);
                currentDate.setDate(currentDate.getDate() + 1);
            }

            return schedule;

        } catch (error) {
            console.error('Error getting schedule:', error);
            return [];
        }
    }

    // Update photographer availability
    async updateAvailability(photographerId, updates) {
        try {
            const calendar = this.photographerCalendars.get(photographerId);
            if (!calendar) {
                throw new Error('Photographer calendar not found');
            }

            // Update calendar settings
            Object.assign(calendar, updates);

            // Clear cache
            this.availabilityCache.clear();

            console.log('Availability updated for photographer:', photographerId);
            return { success: true, calendar };

        } catch (error) {
            console.error('Error updating availability:', error);
            return { success: false, error: error.message };
        }
    }

    // Find alternative dates when requested date is unavailable
    async findAlternativeDates(photographerId, requestedDate, duration) {
        const alternatives = [];
        const requested = new Date(requestedDate);

        // Check next 7 days
        for (let i = 1; i <= 7; i++) {
            const alternativeDate = new Date(requested);
            alternativeDate.setDate(requested.getDate() + i);
            const dateStr = alternativeDate.toISOString().split('T')[0];

            // Check if this date has availability
            const slots = await this.getAvailableSlots(photographerId, dateStr, duration);
            if (slots.length > 0) {
                alternatives.push({
                    date: dateStr,
                    availableSlots: slots.length,
                    nextAvailableSlot: slots[0]?.startTime
                });
            }
        }

        return alternatives.slice(0, 3); // Return top 3 alternatives
    }

    // Find alternative time slots on the same day
    async findAlternativeSlots(photographerId, date, duration) {
        const slots = await this.getAvailableSlots(photographerId, date, duration);
        return slots.slice(0, 3); // Return next 3 available slots
    }

    // Utility methods
    parseTime(timeString) {
        const [hours, minutes] = timeString.split(':').map(Number);
        const date = new Date();
        date.setHours(hours, minutes, 0, 0);
        return date.getTime();
    }

    formatTime(timestamp) {
        const date = new Date(timestamp);
        return date.toTimeString().slice(0, 5); // HH:MM format
    }

    getNextWeekDate() {
        const nextWeek = new Date();
        nextWeek.setDate(nextWeek.getDate() + 7);
        return nextWeek.toISOString().split('T')[0];
    }

    clearAvailabilityCache(photographerId, date) {
        const cacheKey = `${photographerId}_${date}`;
        this.availabilityCache.delete(cacheKey);
    }

    // Sync with external calendar systems (Google Calendar, Outlook, etc.)
    async syncWithExternalCalendar(photographerId, calendarProvider, credentials) {
        try {
            console.log(`Syncing with ${calendarProvider} for photographer:`, photographerId);

            // In real implementation, this would integrate with calendar APIs
            // For now, simulate sync
            await new Promise(resolve => setTimeout(resolve, 1000));

            return {
                success: true,
                syncedEvents: 15, // Mock number of synced events
                lastSync: new Date().toISOString(),
                provider: calendarProvider
            };

        } catch (error) {
            console.error('Error syncing with external calendar:', error);
            return { success: false, error: error.message };
        }
    }

    // Get real-time availability updates
    subscribeToAvailabilityUpdates(photographerId, callback) {
        // In real implementation, this would use WebSockets or Server-Sent Events
        console.log(`Subscribed to availability updates for: ${photographerId}`);

        // Simulate real-time updates
        const interval = setInterval(() => {
            // Check for new bookings or availability changes
            const hasUpdates = Math.random() > 0.9; // 10% chance of update
            if (hasUpdates) {
                callback({
                    type: 'availability_update',
                    photographerId,
                    timestamp: new Date().toISOString(),
                    changes: ['New booking confirmed', 'Schedule updated']
                });
            }
        }, 30000); // Check every 30 seconds

        return () => clearInterval(interval);
    }
}

// Create singleton instance
export const availabilityService = new AvailabilityService();

// Export convenience functions
export const checkAvailability = (photographerId, date, startTime, duration) =>
    availabilityService.checkAvailability(photographerId, date, startTime, duration);

export const getAvailableSlots = (photographerId, date, duration) =>
    availabilityService.getAvailableSlots(photographerId, date, duration);

export const bookTimeSlot = (photographerId, bookingDetails) =>
    availabilityService.bookTimeSlot(photographerId, bookingDetails);

export const getSchedule = (photographerId, startDate, endDate) =>
    availabilityService.getSchedule(photographerId, startDate, endDate);

export const checkPhotographerAvailability = (photographerId, date, sessionType, duration) =>
    availabilityService.checkPhotographerAvailability(photographerId, date, sessionType, duration);

export default availabilityService;
