import app from "./app.js";
import { connect_db_mongoose } from "./db.js";
// import cron from "node-cron";

await connect_db_mongoose();

/*
cron.schedule('0 0 * * *', () => {
    console.log('Hello World! - Running daily at midnight');
    // Add your task logic here
}, {
    scheduled: true,
    timezone: "America/Mazatlan" // e.g., "America/New_York"
});
*/

app.listen(3000);
console.log("Server on port", 3000);
