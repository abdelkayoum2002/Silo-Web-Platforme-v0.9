
function randomDeviceName() {
  const adjectives = [
    "Fast", "Silent", "Red", "Blue", "Smart", "Cool", "Heavy", "Light",
    "Dark", "Bright", "Sharp", "Brave", "Loud", "Calm", "Swift", "Mighty",
    "Golden", "Silver", "Iron", "Crystal", "Shadow", "Wild", "Electric",
    "Frozen", "Fiery", "Stormy", "Cloudy", "Sunny", "Moonlit", "Lucky"
  ];

  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const num = Math.floor(Math.random() * 10000);

  return `${adj}-${num}`;
}

module.exports = {
    randomDeviceName
};