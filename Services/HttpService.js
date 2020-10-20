const fetch = require('node-fetch');

async function httpPost(url, body, auth) {
  let headers = {
    accept: "application/json",
    "content-type": "application/json",
  };

  if (auth !== "undefined") headers.authorization = auth;

  return await fetch(url, {
    headers,
    body: JSON.stringify(body),
    method: "POST",
  });
}

module.exports = { httpPost };
