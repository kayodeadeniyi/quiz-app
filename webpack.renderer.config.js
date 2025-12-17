const rules = require('./webpack.rules');

rules.push({
  test: /\.css$/,
  use: [{ loader: 'style-loader' }, { loader: 'css-loader' }],
});

// Add rule for audio files
rules.push({
  test: /\.(mp3|wav|ogg|m4a)$/,
  type: 'asset/resource',
  generator: {
    filename: 'assets/sounds/[name][ext]'
  }
});

module.exports = {
  // Put your normal webpack config below here
  module: {
    rules,
  },
  resolve: {
    extensions: ['.js', '.ts', '.tsx', '.json'],
  },
};
