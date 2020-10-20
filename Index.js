require("dotenv/config");

const moment = require("moment");

const { addBusinessDays } = require("./Util/Helpers");
const { httpPost } = require("./Services/HttpService");
const { sendTelegramMessage } = require("./Services/TelegramService");

function createScheaduale() {
  let scheaduale = [];

  for (let businnessDays = 1; businnessDays <= 5; businnessDays++) {
    let today = moment().set({
      hour: "12",
      minute: 00,
      seconds: 00,
      millisecond: 00,
    });

    let nextBusinnessDay = addBusinessDays(today, businnessDays);

    scheaduale.push({
      date: nextBusinnessDay.locale("pt-br").format("LLLL"),
      dateHour: nextBusinnessDay.format("YYYY-MM-DDTHH:mm:ssZ"),
      key: nextBusinnessDay.format("HHmmDDMMYYYY"),
    });
  }

  return scheaduale;
}

async function login() {
  let { SELFIT_USER_EMAIL, SELFIT_USER_PASSWORD } = process.env;

  return await httpPost(`${process.env.SELFIT_BASE_URL}/User/login`, {
    email: SELFIT_USER_EMAIL,
    password: SELFIT_USER_PASSWORD,
  })
    .then(async (res) => {
      let response = await res.json();

      if (response.success) return response.data;
      else throw new Error(`Login Failed: ${response.message}`);
    })
    .catch((error) => new Error(`Login Failed: ${error}`));
}

async function createAppointment(user, day) {
  return await httpPost(`${process.env.SELFIT_BASE_URL}/Appointment`, {
    idUnit: user.data.codigoEmpresa,
    idUser: user.data.codigo,
    dateHour: day.dateHour,
    companion: null,
    key: day.key,
  })
    .then(async (res) => await res.json())
    .catch((error) => new Error(`Scheduling Failed: ${error}`));
}

async function Execute() {
  let scheaduale = createScheaduale();

  let user = await login();

  for await (day of scheaduale) {
    let appointment = await createAppointment(user, day);

    let { TELEGRAM_BASE_URL, TELEGRAM_CHAT_ID } = process.env;

    let message = `<b>${day.date}</b>\n\n - ${appointment.message}`;

    await sendTelegramMessage(TELEGRAM_BASE_URL, TELEGRAM_CHAT_ID, message, "HTML");
  }
}

(async function Main() {
  try {
    await Execute();
  } catch (error) {
    console.log(error);
  }
})();
