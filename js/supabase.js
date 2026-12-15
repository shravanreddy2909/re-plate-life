
console.log("SUPABASE FILE LOADED");

console.log("Supabase library:", window.supabase);

const SUPABASE_URL = "YOUR_PROJECT_URL";
const SUPABASE_PUBLISHABLE_KEY = "YOUR_PUBLISHABLE_KEY";

window.supabaseClient = window.supabase.createClient(

    "https://krjcxrqiqmequvriyanj.supabase.co",
    "sb_publishable_aqtnxbYyMpnEnAWbsriknA_DaimS3Fc"
);

console.log("RePlate client:", window.supabaseClient);





