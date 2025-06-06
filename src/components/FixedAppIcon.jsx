import React from 'react';
import * as LucideIcons from 'lucide-react';
import { HelpCircle } from 'lucide-react';

// This is a fixed version of the AppIcon component that ensures
// SVG attributes are properly camelCased for React
function FixedAppIcon({
    name,
    size = 24,
    color = "currentColor",
    className = "",
    strokeWidth = 2,
    ...props
}) {
    const IconComponent = LucideIcons[name];

    // Remove any invalid/problematic props
    const safeProps = { ...props };
    delete safeProps.cl;
    delete safeProps.assName;
    
    // Use a ref and useEffect to correct any SVG attributes after render
    const iconRef = React.useRef(null);
    
    React.useEffect(() => {
        // This fixes attributes after mount, if the component ever renders
        // with kebab-case attributes instead of camelCase
        if (iconRef.current) {
            const svgElement = iconRef.current.querySelector('svg');
            if (svgElement) {
                const paths = svgElement.querySelectorAll('path');
                paths.forEach(path => {
                    // Convert any kebab-case attributes to camelCase
                    if (path.hasAttribute('stroke-width')) {
                        const value = path.getAttribute('stroke-width');
                        path.removeAttribute('stroke-width');
                        path.setAttribute('strokeWidth', value);
                    }
                    if (path.hasAttribute('stroke-linecap')) {
                        const value = path.getAttribute('stroke-linecap');
                        path.removeAttribute('stroke-linecap');
                        path.setAttribute('strokeLinecap', value);
                    }
                    if (path.hasAttribute('stroke-linejoin')) {
                        const value = path.getAttribute('stroke-linejoin');
                        path.removeAttribute('stroke-linejoin');
                        path.setAttribute('strokeLinejoin', value);
                    }
                    if (path.hasAttribute('stroke-miterlimit')) {
                        const value = path.getAttribute('stroke-miterlimit');
                        path.removeAttribute('stroke-miterlimit');
                        path.setAttribute('strokeMiterlimit', value);
                    }
                });
            }
        }
    }, []);

    if (!IconComponent) {
        return (
            <span ref={iconRef}>
                <HelpCircle 
                    size={size} 
                    color="gray" 
                    strokeWidth={strokeWidth} 
                    className={className} 
                    {...safeProps} 
                />
            </span>
        );
    }

    return (
        <span ref={iconRef}>
            <IconComponent
                size={size}
                color={color}
                strokeWidth={strokeWidth}
                className={className}
                {...safeProps}
            />
        </span>
    );
}

export default FixedAppIcon;
