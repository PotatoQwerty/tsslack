require("dotenv").config();

const { App } = require("@slack/bolt");

if (!process.env.SLACK_BOT_TOKEN || !process.env.SLACK_SIGNING_SECRET) {
  console.error(
    "Missing Slack credentials. Copy .env.example to .env and fill in your SLACK_BOT_TOKEN and SLACK_SIGNING_SECRET values.",
  );
  process.exit(1);
}

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  appToken: process.env.SLACK_APP_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
  socketMode: Boolean(process.env.SLACK_APP_TOKEN),
});

app.command("/hello", async ({ ack, respond }) => {
  await ack();
  await respond("Hello from your Slack bot!");
});

app.message(async ({ message, say }) => {
  if (!message.text || message.subtype || message.bot_id) {
    return;
  }

  console.log(`[${message.channel}] ${message.user}: ${message.text}`);

  if (message.text.toLowerCase().includes("hello")) {
    try {
      await say(`Hello <@${message.user}>!`);
    } catch (error) {
      console.error("Unable to reply to message:", error);
    }
  }
});

app.message("goodbye", async ({ message, say }) => {
  const responses = ["Adios", "Au revoir", "Farewell"];
  await say(
    `${responses[Math.floor(Math.random() * responses.length)]} <@${message.user}> 😔`,
  );
});

(async () => {
  await app.start(process.env.PORT || 3000);
  console.log("Slack bot is running!");
})().catch((error) => {
  console.error("Failed to start Slack bot:", error);
  process.exit(1);
});
