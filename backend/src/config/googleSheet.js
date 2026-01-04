module.exports = {
  isEnabled: false,
  getSheet: async () => {
    throw new Error("Google Sheet not configured yet");
  }
};
