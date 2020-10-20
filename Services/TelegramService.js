const { httpPost } = require("./HttpService");

async function sendTelegramMessage(url, chatId, message, parseMode) {
  return await httpPost(`${url}/sendMessage`, {
    text: message,
    chat_id: chatId,
    parse_mode: parseMode,
  })
    .then(async (res) => await res.json())
    .catch((error) => new Error(`Sending Telegram Message Failed: ${error}`));
}

module.exports = { sendTelegramMessage };
