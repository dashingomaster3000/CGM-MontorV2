const pool = require("./db");

// Henter alle patienter sorteret efter navn
async function hentPatienter() {
  const result = await pool.query("SELECT id, cpr, navn FROM patients ORDER BY navn");
  return result.rows;
}

// Henter én patient ud fra CPR-nummer (undefined, hvis den ikke findes)
async function hentPatientMedCpr(cpr) {
  const result = await pool.query(
    "SELECT id, cpr, navn FROM patients WHERE cpr = $1",
    [cpr]
  );
  return result.rows[0];
}

// Henter én patients målinger fra de seneste 14 dage
// Perioden regnes fra nyeste måling: den dag og 13 dage tilbage
async function hentMaalingerSeneste14Dage(patientId) {
  const result = await pool.query(
    `SELECT tidspunkt, glukose_mmol
     FROM maalinger
     WHERE patient_id = $1
       AND tidspunkt >= (
         SELECT date_trunc('day', MAX(tidspunkt)) - INTERVAL '13 days'
         FROM maalinger
         WHERE patient_id = $1
       )
     ORDER BY tidspunkt`,
    [patientId]
  );
  return result.rows;
}

// Gemmer en ny patient og returnerer rækken
async function opretPatient(cpr, navn) {
  const result = await pool.query(
    "INSERT INTO patients (cpr, navn) VALUES ($1, $2) RETURNING id, cpr, navn",
    [cpr, navn]
  );
  return result.rows[0];
}

module.exports = {
  hentPatienter, hentPatientMedCpr, hentMaalingerSeneste14Dage, opretPatient
};
