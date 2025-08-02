const { Client, GatewayIntentBits } = require('discord.js');
require('dotenv').config();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
});

// Common tracking parameters to remove
const TRACKING_PARAMS = [
    // YouTube
    'si', 'feature', 'app', 'gclid', 'fbclid', 'igshid',
    // Instagram
    'igsh', 'igshid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term',
    // Facebook
    'fbclid', 'fb_source', 'fb_ref', 'ref', 'hrc', 'refsrc',
    // Twitter/X
    's', 't', 'ref_src', 'ref_url', 'twclid',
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

client.on('ready', () => {
    console.log(`🤖 ${client.user.tag} is online and watching for trackers!`);
    console.log(`📊 Monitoring ${MONITORED_DOMAINS.length} domains for ${TRACKING_PARAMS.length} tracking parameters`);
});

client.on('messageCreate', async (message) => {
    // Ignore bot messages and messages without content
    if (message.author.bot || !message.content) return;
    
    // Check if message contains URLs with trackers
    const cleanedContent = extractAndCleanUrls(message.content);
    
    if (cleanedContent) {
        try {
            // Delete the original message
            await message.delete();
            
            // Send the cleaned message
            await message.channel.send({
                content: `<@${message.author.id}> said: ${cleanedContent}\n-# tracker was removed by Bust-a-Tracker bot`,
                allowedMentions: { users: [message.author.id] }
            });
            
            console.log(`🧹 Cleaned trackers from message by ${message.author.tag} in #${message.channel.name}`);
        } catch (error) {
            console.error('Error processing message:', error);
            // If we can't delete the message, just log it
            if (error.code === 50013) {
                console.log('❌ Missing permissions to delete messages');
            }
        }
    }
});

client.on('error', (error) => {
    console.error('Discord client error:', error);
});

// Login to Discord
const token = process.env.DISCORD_TOKEN;
if (!token) {
    console.error('❌ DISCORD_TOKEN not found in environment variables');
    console.log('Please create a .env file with your bot token:');
    console.log('DISCORD_TOKEN=your_bot_token_here');
    process.exit(1);
}

client.login(token);