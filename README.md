# Query String Privacy Police Discord Bot

A minimal Discord.js bot that automatically removes tracking parameters from social media URLs to protect user privacy.

## Features

- 🔍 Monitors messages for URLs from YouTube, Instagram, Facebook, and X (Twitter)
- 🧹 Automatically removes common tracking parameters
- 🗑️ Deletes the original message with trackers
- 📝 Reposts the cleaned message while crediting the original author
- 🤖 Identifies itself as "Bust-a-Tracker bot"

## Supported Platforms

- **YouTube** (`youtube.com`, `youtu.be`)
- **Instagram** (`instagram.com`)
- **Facebook** (`facebook.com`, `fb.com`)
- **X/Twitter** (`twitter.com`, `x.com`)

## Tracking Parameters Removed

The bot removes common tracking parameters including:
- `si`, `feature`, `app` (YouTube)
- `igsh`, `igshid` (Instagram)
- `fbclid`, `fb_source`, `fb_ref` (Facebook)
- `s`, `t`, `ref_src` (Twitter/X)
- `utm_*` parameters (Universal)
- `gclid`, `dclid`, `msclkid` (Google/Microsoft ads)
- And many more...

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create a Discord application and bot:**
   - Go to [Discord Developer Portal](https://discord.com/developers/applications)
   - Create a new application
   - Go to the "Bot" section
   - Create a bot and copy the token

3. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and configure your settings:
   ```
   DISCORD_TOKEN=your_bot_token_here
   WEB_PORT=3000
   WEB_SERVER=false
   ```

4. **Invite the bot to your server:**
   - In the Discord Developer Portal, go to OAuth2 > URL Generator
   - Select scopes: `bot`
   - Select permissions: `Send Messages`, `Manage Messages`, `Read Message History`
   - Use the generated URL to invite the bot

5. **Run the bot:**
   ```bash
   npm start
   ```

## Web Interface

The bot also provides an optional web interface where users can:

1. Paste URLs with tracking parameters
2. Get cleaned versions of those URLs
3. See which tracking parameters were removed
4. Copy the cleaned URL to clipboard

### Enabling the Web Interface

The web interface is disabled by default. To enable it, set `WEB_SERVER=true` in your `.env` file:

```
WEB_SERVER=true
WEB_PORT=3000
```

### Accessing the Web Interface

When enabled, the web interface runs on the specified port (default: 3000). You can access it at: http://localhost:3000
You can change the port by setting the `WEB_PORT` environment variable in your `.env` file.

## Required Permissions

The bot needs the following Discord permissions:
- **Send Messages** - To repost cleaned messages
- **Manage Messages** - To delete messages with trackers
- **Read Message History** - To read incoming messages

## How It Works

1. The bot monitors all messages in channels it has access to
2. When a message contains a URL from a monitored domain with tracking parameters:
   - The original message is deleted
   - A new message is posted with the cleaned URL
   - The new message credits the original author
   - A small note indicates the tracker was removed

## Example

**Original message:**
```
Check out this video: https://youtube.com/watch?v=dQw4w9WgXcQ&si=abc123&feature=share
```

**Bot response:**
```
@username said: Check out this video: https://youtube.com/watch?v=dQw4w9WgXcQ
tracker was removed by Bust-a-Tracker bot
```

## Privacy Benefits

- Prevents tracking companies from collecting user data through URL parameters
- Reduces the digital footprint when sharing links
- Maintains the functionality of shared links while removing surveillance
- Educates users about tracking parameters through automated cleanup

## License

MIT License - Feel free to use and modify as needed.