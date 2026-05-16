/* ================================================
   config.js — CONFIGURATION FILE
   
   ⚠️  THIS IS THE ONLY FILE YOU NEED TO EDIT
   
   After you set up Google Sheets (Step 3 in PLAN.html),
   paste your Google Apps Script Web App URL below.
   
   HOW TO GET YOUR URL:
   1. Open your Google Sheet
   2. Click Extensions → Apps Script
   3. Paste the code from script.gs
   4. Click Deploy → New Deployment
   5. Set "Who has access" to "Anyone"
   6. Click Deploy → copy the Web App URL
   7. Paste it below (replace the placeholder)
================================================ */

const CONFIG = {

  /* 
    YOUR GOOGLE APPS SCRIPT WEB APP URL
    Replace this with your actual URL after deploying.
    
    It will look like:
    https://script.google.com/macros/s/AKfycb.../exec
  */
  SHEET_URL: "https://script.google.com/macros/s/AKfycbz3ck4dfChR2elrFtt0fO0D0aCYwKoEXJNlrmOFK0-CQL5SXaQ923JS3bYD8lTQVXk2/exec",

  /*
    APP NAME — shown in the browser tab
  */
  APP_NAME: "Final Year Tracker",

  /*
    YOUR NAME — shown in greetings (optional)
    e.g. "Arjun" → "Keep going, Arjun!"
  */
  YOUR_NAME: "Bro",

  /*
    JOURNEY START DATE
    Set this to the date you started your final year.
    Format: "YYYY-MM-DD"
  */
  START_DATE: "2026-06-01",

  /*
    TARGET DATE — when you want to get your first job
    Format: "YYYY-MM-DD"
  */
  TARGET_DATE: "2027-05-31",

  /*
    OFFLINE MODE
    If true → data saves to browser (localStorage) instead of Google Sheets.
    Useful for testing before you set up the Sheet.
    Set to false once your Google Sheet URL is added above.
  */
  OFFLINE_MODE: false,

};