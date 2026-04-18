const { getDefaultConfig } = require('expo/metro-config');

// Prevent Metro from crashing when macOS blocks Watchman access.
// Metro will fall back to the node-crawler file watcher automatically.
process.env.WATCHMAN_BINARY = 'false';

const config = getDefaultConfig(__dirname);

module.exports = config;
