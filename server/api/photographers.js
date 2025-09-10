// server/api/photographers.js
const express = require('express');
const router = express.Router();

// Import our photographer service (we'll need to create this file)
const { getPhotographerById, checkPhotographerAvailability } = require('../services/photographerService');

// API endpoint for finding matching photographers
router.post('/find-matches', async (req, res) => {
    try {
        const { userRequirements } = req.body;

        if (!userRequirements) {
            return res.status(400).json({ error: 'userRequirements object is required' });
        }

        console.log('[Photographers API] Finding matches for:', userRequirements);

        const { searchPhotographersOnline } = require('../services/photographerService');
        const matchingPhotographers = await searchPhotographersOnline(userRequirements.type);

        res.json({
            success: true,
            photographers: matchingPhotographers,
            count: matchingPhotographers.length
        });
    } catch (error) {
        console.error('Error finding photographer matches:', error);
        res.status(500).json({
            error: 'Failed to find photographer matches',
            message: error.message
        });
    }
});

// API endpoint for getting photographer details
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const photographer = getPhotographerById(id);

        if (!photographer) {
            return res.status(404).json({ error: 'Photographer not found' });
        }

        res.json({
            success: true,
            photographer
        });
    } catch (error) {
        console.error('Error fetching photographer details:', error);
        res.status(500).json({
            error: 'Failed to fetch photographer details',
            message: error.message
        });
    }
});

// API endpoint for checking photographer availability
router.post('/:id/availability', async (req, res) => {
    try {
        const { id } = req.params;
        const { date } = req.body;

        if (!date) {
            return res.status(400).json({ error: 'Date is required' });
        }

        const isAvailable = checkPhotographerAvailability(id, date);
        const photographer = getPhotographerById(id);

        if (!photographer) {
            return res.status(404).json({ error: 'Photographer not found' });
        }

        res.json({
            success: true,
            photographerId: id,
            date,
            available: isAvailable,
            photographer: {
                name: photographer.name,
                availability: photographer.availability
            }
        });
    } catch (error) {
        console.error('Error checking photographer availability:', error);
        res.status(500).json({
            error: 'Failed to check availability',
            message: error.message
        });
    }
});

// API endpoint for getting all photographers (admin/debug)
router.get('/', async (req, res) => {
    try {
        // In a real implementation, this would be from a database
        const { PHOTOGRAPHER_DATABASE } = require('../services/photographerService');

        res.json({
            success: true,
            photographers: PHOTOGRAPHER_DATABASE,
            count: PHOTOGRAPHER_DATABASE.length
        });
    } catch (error) {
        console.error('Error fetching photographers:', error);
        res.status(500).json({
            error: 'Failed to fetch photographers',
            message: error.message
        });
    }
});

// API endpoint for searching the web for photographers
router.post('/search', async (req, res) => {
    try {
        const { query } = req.body;

        if (!query) {
            return res.status(400).json({ error: 'Search query is required' });
        }

        console.log('[Photographers API] Searching the web for:', query);

                const { searchPhotographersOnline } = require('../services/photographerService');
        const searchResults = await searchPhotographersOnline(query);

        res.json({
            success: true,
            photographers: searchResults,
            count: searchResults.length
        });
    } catch (error) {
        console.error('Error searching for photographers:', error);
        res.status(500).json({
            error: 'Failed to search for photographers',
            message: error.message
        });
    }
});

// API endpoint for searching the web for photographers
router.post('/search', async (req, res) => {
    try {
        const { query } = req.body;

        if (!query) {
            return res.status(400).json({ error: 'Search query is required' });
        }

        console.log('[Photographers API] Searching the web for:', query);

        // Placeholder for web scraping and search logic
        // In the next step, we will implement this service function
        // const searchResults = await searchPhotographersOnline(query);

        // For now, return a mock response
        const mockResults = [
            { name: 'John Doe Photography', specialty: 'Weddings', location: 'London' },
            { name: 'Jane Smith Studios', specialty: 'Portraits', location: 'London' },
        ];

        res.json({
            success: true,
            photographers: mockResults,
            count: mockResults.length
        });
    } catch (error) {
        console.error('Error searching for photographers:', error);
        res.status(500).json({
            error: 'Failed to search for photographers',
            message: error.message
        });
    }
});

const { sendOutreachEmail } = require('../services/emailService');

// API endpoint for contacting photographers
router.post('/contact', async (req, res) => {
    try {
        const { photographers, userRequest } = req.body;

        if (!photographers || !userRequest) {
            return res.status(400).json({ error: 'Photographers and userRequest objects are required' });
        }

        const emailPromises = photographers.map(photographer => 
            sendOutreachEmail(photographer, userRequest)
        );

        const results = await Promise.all(emailPromises);

        res.json({
            success: true,
            message: 'Outreach emails sent successfully.',
            results,
        });
    } catch (error) {
        console.error('Error contacting photographers:', error);
        res.status(500).json({
            error: 'Failed to contact photographers',
            message: error.message
        });
    }
});

module.exports = router;
