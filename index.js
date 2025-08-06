const { Client, GatewayIntentBits } = require('discord.js');
require('dotenv').config();

// Import URL cleaning tools
const { cleanUrl, extractAndCleanUrls, TRACKING_PARAMS, MONITORED_DOMAINS } = require('./tools.js');

// Import web server
const { startWebServer } = require('./http.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
});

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

// Start the web server if enabled
const WEB_SERVER = process.env.WEB_SERVER === 'true';
if (WEB_SERVER) {
    const WEB_PORT = process.env.WEB_PORT || 3000;
    startWebServer(WEB_PORT);
} else {
    console.log('🌐 Web server disabled (WEB_SERVER=false)');
}

// Login to Discord
const token = process.env.DISCORD_TOKEN;
if (!token) {
    console.error('❌ DISCORD_TOKEN not found in environment variables');
    console.log('Please create a .env file with your bot token:');
    console.log('DISCORD_TOKEN=your_bot_token_here');
    process.exit(1);
}

client.login(token);
