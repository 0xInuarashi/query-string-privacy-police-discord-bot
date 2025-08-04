// URL cleaning and tracking parameter removal tools

// Common tracking parameters to remove
const TRACKING_PARAMS = [
    // YouTube
    'si', 'feature', 'app', 'gclid', 'fbclid', 'igshid',
    // Instagram
    'igsh', 'igshid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term',
    // Facebook
    'fbclid', 'fb_source', 'fb_ref', 'ref', 'hrc', 'refsrc',
    // Twitter/X
    't', 'ref_src', 'ref_url', 'twclid', // we permit 's'
    // General tracking
    'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term',
    'gclid', 'dclid', 'msclkid', 'mc_cid', 'mc_eid',
    '_ga', '_gl', 'wbraid', 'gbraid'
];

// Domains to monitor
const MONITORED_DOMAINS = [
    'youtube.com', 'youtu.be', 'm.youtube.com', 'www.youtube.com',
    'instagram.com', 'www.instagram.com', 'm.instagram.com',
    'facebook.com', 'www.facebook.com', 'm.facebook.com', 'fb.com',
    'twitter.com', 'www.twitter.com', 'm.twitter.com', 'x.com', 'www.x.com'
];

function cleanUrl(url) {
    try {
        const urlObj = new URL(url);
        
        // Check if this is a domain we monitor
        const isMonitored = MONITORED_DOMAINS.some(domain => 
            urlObj.hostname === domain || urlObj.hostname.endsWith('.' + domain)
        );
        
        if (!isMonitored) {
            return null; // Don't process URLs from unmonitored domains
        }
        
        let hasTrackers = false;
        
        // Remove tracking parameters
        TRACKING_PARAMS.forEach(param => {
            if (urlObj.searchParams.has(param)) {
                urlObj.searchParams.delete(param);
                hasTrackers = true;
            }
        });
        
        // Return cleaned URL only if trackers were found
        return hasTrackers ? urlObj.toString() : null;
    } catch (error) {
        return null; // Invalid URL
    }
}

function extractAndCleanUrls(message) {
    // Regex to find URLs
    const urlRegex = /https?:\/\/[^\s<>"\[\]{}|\\^`]+/gi;
    const urls = message.match(urlRegex) || [];
    
    let cleanedMessage = message;
    let hasTrackers = false;
    
    urls.forEach(url => {
        const cleanedUrl = cleanUrl(url);
        if (cleanedUrl) {
            cleanedMessage = cleanedMessage.replace(url, cleanedUrl);
            hasTrackers = true;
        }
    });
    
    return hasTrackers ? cleanedMessage : null;
}

module.exports = {
    cleanUrl,
    extractAndCleanUrls,
    TRACKING_PARAMS,
    MONITORED_DOMAINS
};