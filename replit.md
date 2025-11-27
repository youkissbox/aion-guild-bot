# Aion Guild Bot

## Overview
This is a Discord bot for the Aion game that allows users to register their guild membership through Discord commands. The bot creates Discord roles for guilds and assigns them to users automatically.

## Project Type
Backend-only Discord bot application (no frontend)

## Tech Stack
- **Runtime**: Node.js 20
- **Language**: JavaScript (CommonJS)
- **Framework**: discord.js v14
- **Environment Management**: dotenv

## Features
- **Guild Registration**: Users can register their guild using the `!길드등록 [길드이름]` command
- **Auto Role Creation**: Automatically creates Discord roles for guilds if they don't exist
- **Auto Role Assignment**: Assigns the guild role to users who register

## Project Structure
```
.
├── index.js           # Main bot entry point
├── package.json       # Node.js dependencies and scripts
├── package-lock.json  # Locked dependency versions
└── .gitignore        # Git ignore rules
```

## Configuration

### Environment Variables
- `TOKEN`: Discord bot token (stored in Replit Secrets)

### Bot Permissions Required
The bot needs the following Discord permissions:
- **Manage Roles**: To create and assign guild roles
- **Read Messages/View Channels**: To see commands
- **Send Messages**: To reply to users

**Important**: The bot's role must be positioned higher in the Discord server's role hierarchy than the guild roles it creates.

## Discord Bot Intents
The bot uses the following gateway intents:
- `Guilds`: Access to server information
- `GuildMembers`: Access to member information (required for role assignment)
- `GuildMessages`: Access to message events
- `MessageContent`: Access to message content (required for command parsing)

## Commands
- `!길드등록 [길드이름]`: Register your guild and get assigned the guild role
  - Example: `!길드등록 천명`
  - Creates a role with the guild name if it doesn't exist
  - Assigns the role to the user who runs the command

## Setup Instructions
1. Create a Discord application at https://discord.com/developers/applications
2. Create a bot user and copy the bot token
3. Add the token to Replit Secrets as `TOKEN`
4. Enable the following Privileged Gateway Intents in the Discord Developer Portal:
   - Server Members Intent
   - Message Content Intent
5. Invite the bot to your server with the Manage Roles permission
6. The bot will start automatically via the workflow

## Running the Bot
The bot runs automatically through the "Discord Bot" workflow. To restart it manually:
```bash
npm start
```

## Recent Changes
- **2025-11-27**: Initial project import and Replit environment setup
  - Added npm start script to package.json
  - Configured Discord Bot workflow
  - Added .gitignore for Node.js projects
  - Created project documentation

## User Preferences
None specified yet.

## Notes
- The bot uses Korean language for user-facing messages
- Guild roles are created with a default color of `0x00ff99` (cyan/teal)
- The command prefix is `!` and can be modified in index.js
