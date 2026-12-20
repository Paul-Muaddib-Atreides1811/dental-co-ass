'use strict';
/* ============ Clinical quick reference (study summary; verify with current sources) ============ */
const R = (k, id, en) => ({ k, x: { id, en } });
const B = (id, en) => ({ id, en });
const MAL = 'Malamed, Handbook of Local Anesthesia, 7th ed. (2020)';
const LF = 'Little & Falace\'s Dental Management of the Medically Compromised Patient, 9th ed. (2018)';
const ADA19 = 'Lockhart PB et al. ADA guideline on antibiotics for dental pain and swelling, JADA 2019;150(11):906–921';
const HUPP = 'Hupp, Ellis & Tucker, Contemporary Oral and Maxillofacial Surgery, 7th ed. (2019)';
const MED = 'Malamed, Medical Emergencies in the Dental Office, 7th ed. (2015)';

const REF = [
  /* ---------- Local anaesthesia ---------- */
  { id: 'la-lido', cat: 'anes', kw: ['lignokain', 'lignocaine', 'lidocaine', 'pehacain', 'xylocaine', 'anestesi', 'anesthesia', 'karpul'], t: B('Lidokain 2%', 'Lidocaine 2%'), rows: [
    R('dose', 'Dengan epinefrin: 7 mg/kg, maks 500 mg (label FDA). Banyak institusi memakai batas konservatif 4,4 mg/kg, maks 300 mg.', 'With epinephrine: 7 mg/kg, max 500 mg (FDA label). Many institutions use the conservative 4.4 mg/kg, max 300 mg.'),
    R('dose', 'Tanpa vasokonstriktor: 4,4 mg/kg, maks 300 mg.', 'Plain: 4.4 mg/kg, max 300 mg.'),
    R('info', '1 karpul 1,8 mL = 36 mg. Onset 2–3 menit; anestesi pulpa ± 60 menit dengan epinefrin.', 'One 1.8 mL cartridge = 36 mg. Onset 2–3 min; pulpal anaesthesia about 60 min with epinephrine.'),
    R('ok', 'Pilihan utama pada ibu hamil dan menyusui.', 'First choice in pregnancy and breastfeeding.'),
    R('warn', 'Penyakit hati berat: dimetabolisme di hati, pakai dosis serendah mungkin.', 'Severe liver disease: hepatic metabolism, use the lowest dose.'),
    R('no', 'Alergi amida yang terbukti (sangat jarang).', 'Proven amide allergy (very rare).'),
  ], src: [MAL] },
  { id: 'la-arti', cat: 'anes', kw: ['articaine', 'septanest', 'anestesi', 'infiltrasi'], t: B('Artikain 4% + epinefrin', 'Articaine 4% + epinephrine'), rows: [
    R('dose', '7 mg/kg, maks 500 mg. 1 karpul 1,7 mL = 68 mg (1,8 mL = 72 mg).', '7 mg/kg, max 500 mg. One 1.7 mL cartridge = 68 mg (1.8 mL = 72 mg).'),
    R('info', 'Difusi ke tulang baik; infiltrasi bukal sering cukup. Sebagian dimetabolisme di plasma (waktu paruh ± 20–30 menit).', 'Good bone diffusion; buccal infiltration is often enough. Partly metabolised in plasma (half-life about 20–30 min).'),
    R('warn', 'Tidak dianjurkan untuk anak di bawah 4 tahun.', 'Not recommended under 4 years of age.'),
    R('warn', 'Laporan parestesia lebih sering pada blok alveolaris inferior dengan larutan 4%; banyak klinisi memilih infiltrasi.', 'More paraesthesia reports with 4% solutions in inferior alveolar blocks; many clinicians prefer infiltration.'),
    R('warn', 'Methemoglobinemia (jarang): hati-hati pada defisiensi G6PD atau methemoglobinemia.', 'Methaemoglobinaemia (rare): caution in G6PD deficiency or methaemoglobinaemia.'),
  ], src: [MAL] },
  { id: 'la-mepi', cat: 'anes', kw: ['mepivacaine', 'scandonest', 'polos', 'plain', 'tanpa epinefrin'], t: B('Mepivakain 3% polos', 'Mepivacaine 3% plain'), rows: [
    R('dose', '6,6 mg/kg, maks 400 mg. 1 karpul 1,8 mL = 54 mg.', '6.6 mg/kg, max 400 mg. One 1.8 mL cartridge = 54 mg.'),
    R('ok', 'Pilihan bila vasokonstriktor dikontraindikasikan dan untuk tindakan singkat.', 'Choice when a vasoconstrictor is contraindicated and for short procedures.'),
    R('info', 'Anestesi pulpa singkat: ± 20 menit (infiltrasi) sampai 40 menit (blok).', 'Short pulpal anaesthesia: about 20 min (infiltration) to 40 min (block).'),
    R('warn', 'Anak kecil: dosis maksimal mudah terlampaui, hitung dari berat badan.', 'Small children: easy to exceed the maximum, calculate from weight.'),
  ], src: [MAL] },
  { id: 'la-prilo', cat: 'anes', kw: ['prilocaine', 'citanest', 'felipresin', 'felypressin'], t: B('Prilokain 4% / 3% + felipresin', 'Prilocaine 4% / 3% + felypressin'), rows: [
    R('dose', '8 mg/kg, maks 600 mg.', '8 mg/kg, max 600 mg.'),
    R('warn', 'Risiko methemoglobinemia: hindari pada methemoglobinemia, anemia berat, atau obat oksidan.', 'Methaemoglobinaemia risk: avoid in methaemoglobinaemia, severe anaemia or with oxidising drugs.'),
    R('no', 'Sediaan dengan felipresin: hindari pada kehamilan (efek oksitosik).', 'Felypressin formulations: avoid in pregnancy (oxytocic effect).'),
  ], src: [MAL] },
  { id: 'la-bupi', cat: 'anes', kw: ['bupivacaine', 'marcaine', 'long acting', 'durasi panjang'], t: B('Bupivakain 0,5% + epinefrin 1:200.000', 'Bupivacaine 0.5% + epinephrine 1:200,000'), rows: [
    R('dose', '1,3 mg/kg, maks 90 mg. 1 karpul 1,8 mL = 9 mg.', '1.3 mg/kg, max 90 mg. One 1.8 mL cartridge = 9 mg.'),
    R('ok', 'Durasi panjang: bedah lama dan kontrol nyeri pasca operasi.', 'Long acting: lengthy surgery and post-operative pain control.'),
    R('no', 'Anak dan pasien berkebutuhan khusus (baal lama, risiko menggigit bibir/lidah).', 'Children and patients with special needs (prolonged numbness, lip/tongue biting).'),
    R('warn', 'Kardiotoksisitas lebih tinggi dibanding amida lain.', 'More cardiotoxic than other amides.'),
  ], src: [MAL] },
  { id: 'la-epi', cat: 'anes', kw: ['epinefrin', 'adrenalin', 'epinephrine', 'vasokonstriktor', 'jantung', 'beta bloker', 'propranolol'], t: B('Batas epinefrin & interaksi', 'Epinephrine limits & interactions'), rows: [
    R('dose', 'Dewasa sehat: maks 0,2 mg per kunjungan. Pasien kardiovaskular: maks 0,04 mg (± 2 karpul 1:100.000).', 'Healthy adult: max 0.2 mg per visit. Cardiovascular patient: max 0.04 mg (about 2 cartridges of 1:100,000).'),
    R('info', '1:100.000 = 0,01 mg/mL → 0,018 mg per karpul 1,8 mL. 1:80.000 → 0,0225 mg. 1:200.000 → 0,009 mg.', '1:100,000 = 0.01 mg/mL → 0.018 mg per 1.8 mL cartridge. 1:80,000 → 0.0225 mg. 1:200,000 → 0.009 mg.'),
    R('no', 'Tunda tindakan elektif bila TD ≥ 180/110, angina tidak stabil, infark miokard atau stroke < 6 bulan, aritmia atau hipertiroid tak terkontrol, feokromositoma.', 'Defer elective care with BP ≥ 180/110, unstable angina, MI or stroke < 6 months, uncontrolled arrhythmia or hyperthyroidism, phaeochromocytoma.'),
    R('warn', 'Interaksi: beta-bloker non-selektif (propranolol) → hipertensi dan bradikardia refleks; antidepresan trisiklik; pengguna kokain (tunda ≥ 24 jam).', 'Interactions: non-selective beta-blockers (propranolol) → hypertension and reflex bradycardia; tricyclic antidepressants; recent cocaine use (wait ≥ 24 h).'),
    R('info', 'Selalu aspirasi dan suntik perlahan (± 1 mL/menit).', 'Always aspirate and inject slowly (about 1 mL/min).'),
  ], src: [MAL, LF] },

  /* ---------- Antibiotics ---------- */
  { id: 'abx-amox', cat: 'abx', kw: ['amoxicillin', 'amoksisilin', 'penisilin', 'abses', 'infeksi', 'selulitis'], t: B('Amoksisilin', 'Amoxicillin'), rows: [
    R('dose', 'Dewasa: 500 mg tiap 8 jam, 3–7 hari. Evaluasi ulang hari ke-3; hentikan 24 jam setelah gejala membaik.', 'Adult: 500 mg every 8 h for 3–7 days. Re-evaluate at day 3; stop 24 h after symptoms resolve.'),
    R('dose', 'Anak: 25–50 mg/kg/hari dibagi tiap 8 jam (maks 500 mg/dosis).', 'Child: 25–50 mg/kg/day divided every 8 h (max 500 mg/dose).'),
    R('ok', 'Infeksi odontogenik dengan tanda sistemik (demam, malaise, limfadenopati), pembengkakan menyebar/selulitis, trismus.', 'Odontogenic infection with systemic signs (fever, malaise, lymphadenopathy), spreading swelling/cellulitis, trismus.'),
    R('no', 'Bukan pengganti perawatan definitif: pulpitis ireversibel, periodontitis apikalis simtomatik, atau abses lokal tanpa tanda sistemik pada pasien imunokompeten → drainase, pulpektomi, atau ekstraksi.', 'Not a substitute for definitive care: irreversible pulpitis, symptomatic apical periodontitis, or a localised abscess without systemic signs in an immunocompetent patient → drainage, pulpectomy or extraction.'),
    R('no', 'Alergi penisilin.', 'Penicillin allergy.'),
  ], src: [ADA19] },
  { id: 'abx-amoxclav', cat: 'abx', kw: ['co-amoxiclav', 'augmentin', 'klavulanat', 'clavulanate'], t: B('Amoksisilin-klavulanat', 'Amoxicillin-clavulanate'), rows: [
    R('dose', '500/125 mg tiap 8 jam atau 875/125 mg tiap 12 jam.', '500/125 mg every 8 h or 875/125 mg every 12 h.'),
    R('ok', 'Bila respons amoksisilin tidak memadai setelah 48–72 jam atau infeksi lebih berat.', 'When amoxicillin response is inadequate after 48–72 h or the infection is more severe.'),
    R('warn', 'Diare lebih sering; riwayat ikterus kolestatik akibat obat ini.', 'More diarrhoea; previous cholestatic jaundice with this drug.'),
  ], src: [ADA19] },
  { id: 'abx-clinda', cat: 'abx', kw: ['clindamycin', 'klindamisin', 'alergi penisilin', 'penicillin allergy'], t: B('Klindamisin', 'Clindamycin'), rows: [
    R('dose', 'Dewasa 300 mg tiap 6 jam (4×/hari). Anak 8–20 mg/kg/hari dibagi 3–4 dosis.', 'Adult 300 mg every 6 h (4×/day). Child 8–20 mg/kg/day in 3–4 divided doses.'),
    R('ok', 'Alternatif pada alergi penisilin.', 'Alternative in penicillin allergy.'),
    R('warn', 'Risiko kolitis Clostridioides difficile: hentikan dan rujuk bila diare berat atau berdarah.', 'Clostridioides difficile colitis risk: stop and refer if diarrhoea is severe or bloody.'),
    R('no', 'Tidak lagi direkomendasikan untuk profilaksis endokarditis (AHA 2021).', 'No longer recommended for endocarditis prophylaxis (AHA 2021).'),
  ], src: [ADA19, 'Wilson WR et al. Circulation 2021;143:e963–e978'] },
  { id: 'abx-azi', cat: 'abx', kw: ['azithromycin', 'azitromisin', 'makrolida', 'alergi penisilin'], t: B('Azitromisin', 'Azithromycin'), rows: [
    R('dose', '500 mg hari ke-1, lalu 250 mg hari ke-2 sampai 5.', '500 mg on day 1, then 250 mg on days 2–5.'),
    R('ok', 'Alternatif pada alergi penisilin.', 'Alternative in penicillin allergy.'),
    R('warn', 'Perpanjangan interval QT: hati-hati dengan obat lain yang memperpanjang QT dan penyakit jantung.', 'QT prolongation: caution with other QT-prolonging drugs and heart disease.'),
  ], src: [ADA19] },
  { id: 'abx-metro', cat: 'abx', kw: ['metronidazole', 'metronidazol', 'flagyl', 'anaerob', 'NUG', 'nekrotikans'], t: B('Metronidazol', 'Metronidazole'), rows: [
    R('dose', '500 mg tiap 8 jam; bisa dikombinasi dengan amoksisilin pada infeksi berat atau bila amoksisilin saja gagal.', '500 mg every 8 h; may be combined with amoxicillin in severe infection or amoxicillin failure.'),
    R('ok', 'Bakteri anaerob; gingivitis/periodontitis nekrotikans dengan keterlibatan sistemik.', 'Anaerobes; necrotising gingivitis/periodontitis with systemic involvement.'),
    R('no', 'Alkohol selama terapi dan sampai 3 hari sesudahnya (reaksi mirip disulfiram).', 'Alcohol during treatment and for 3 days after (disulfiram-like reaction).'),
    R('warn', 'Meningkatkan efek warfarin (INR naik). Hindari pada trimester I kehamilan.', 'Increases warfarin effect (INR rises). Avoid in the first trimester.'),
  ], src: [ADA19, LF] },
  { id: 'abx-ie', cat: 'abx', kw: ['profilaksis', 'prophylaxis', 'endokarditis', 'endocarditis', 'katup', 'valve', 'AHA', 'sendi prostetik'], t: B('Profilaksis endokarditis infektif (AHA 2021)', 'Infective endocarditis prophylaxis (AHA 2021)'), rows: [
    R('info', 'Hanya untuk risiko tertinggi: katup jantung prostetik atau material prostetik perbaikan katup; riwayat endokarditis; penyakit jantung bawaan sianotik yang belum diperbaiki atau diperbaiki dengan material prostetik (6 bulan pertama atau ada defek residual); transplantasi jantung dengan valvulopati.', 'Highest-risk patients only: prosthetic valve or prosthetic repair material; previous endocarditis; unrepaired cyanotic congenital heart disease or repair with prosthetic material (first 6 months, or residual defect); heart transplant with valvulopathy.'),
    R('info', 'Tindakan: manipulasi jaringan gingiva atau regio periapikal, atau perforasi mukosa (ekstraksi, scaling, PSA). Tidak perlu: injeksi anestesi pada jaringan tidak terinfeksi, radiograf, penyesuaian alat ortodonti/prostodonti, tanggalnya gigi sulung.', 'Procedures: manipulation of gingival tissue or the periapical region, or mucosal perforation (extraction, scaling, root canal). Not needed: anaesthetic injection through uninfected tissue, radiographs, adjusting orthodontic/prosthodontic appliances, shedding primary teeth.'),
    R('dose', 'Amoksisilin 2 g per oral (anak 50 mg/kg) 30–60 menit sebelum tindakan.', 'Amoxicillin 2 g orally (child 50 mg/kg) 30–60 min before the procedure.'),
    R('dose', 'Alergi penisilin: sefaleksin 2 g (anak 50 mg/kg) bila tidak ada riwayat anafilaksis/angioedema/urtikaria; atau azitromisin/klaritromisin 500 mg (anak 15 mg/kg); atau doksisiklin 100 mg (anak < 45 kg: 2,2 mg/kg).', 'Penicillin allergy: cephalexin 2 g (child 50 mg/kg) if no history of anaphylaxis/angioedema/urticaria; or azithromycin/clarithromycin 500 mg (child 15 mg/kg); or doxycycline 100 mg (child < 45 kg: 2.2 mg/kg).'),
    R('no', 'Klindamisin tidak lagi direkomendasikan.', 'Clindamycin is no longer recommended.'),
    R('info', 'Sendi prostetik: profilaksis umumnya tidak diperlukan (ADA 2015).', 'Prosthetic joints: prophylaxis generally not needed (ADA 2015).'),
  ], src: ['Wilson WR et al. Circulation 2021;143:e963–e978', 'Sollecito TP et al. JADA 2015;146(1):11–16'] },

  /* ---------- Analgesics ---------- */
  { id: 'an-ibu', cat: 'analg', kw: ['ibuprofen', 'NSAID', 'AINS', 'nyeri', 'pain', 'proris'], t: B('Ibuprofen', 'Ibuprofen'), rows: [
    R('dose', 'Dewasa 400 mg tiap 6–8 jam (bisa 600 mg); maks 2.400 mg/hari (resep) atau 1.200 mg/hari (swamedikasi).', 'Adult 400 mg every 6–8 h (up to 600 mg); max 2,400 mg/day (prescription) or 1,200 mg/day (over the counter).'),
    R('dose', 'Anak (≥ 6 bulan): 5–10 mg/kg tiap 6–8 jam, maks 40 mg/kg/hari.', 'Child (≥ 6 months): 5–10 mg/kg every 6–8 h, max 40 mg/kg/day.'),
    R('ok', 'Nyeri dental akut dan inflamasi pasca tindakan; dikombinasi parasetamol lebih efektif dan mengurangi kebutuhan opioid.', 'Acute dental pain and post-operative inflammation; combined with paracetamol it works better and avoids opioids.'),
    R('no', 'Ulkus peptik/perdarahan saluran cerna, gagal ginjal, asma sensitif aspirin/NSAID, kehamilan ≥ 20 minggu, alergi NSAID.', 'Peptic ulcer/GI bleeding, renal failure, aspirin/NSAID-sensitive asthma, pregnancy ≥ 20 weeks, NSAID allergy.'),
    R('warn', 'Antikoagulan dan antiplatelet, hipertensi (mengurangi efek obat antihipertensi), gagal jantung, lansia.', 'Anticoagulants and antiplatelets, hypertension (blunts antihypertensives), heart failure, older adults.'),
  ], src: ['Carrasco-Labra A et al. ADA guideline on acute dental pain, JADA 2024;155(2):102–117', LF] },
  { id: 'an-para', cat: 'analg', kw: ['paracetamol', 'parasetamol', 'acetaminophen', 'asetaminofen', 'panadol', 'sanmol'], t: B('Parasetamol', 'Paracetamol (acetaminophen)'), rows: [
    R('dose', 'Dewasa 500–1.000 mg tiap 6 jam (jarak minimal 4 jam), maks 4 g/hari; 2–3 g/hari pada penyakit hati, alkoholisme, atau berat badan rendah.', 'Adult 500–1,000 mg every 6 h (at least 4 h apart), max 4 g/day; 2–3 g/day with liver disease, alcohol misuse or low body weight.'),
    R('dose', 'Anak 10–15 mg/kg tiap 4–6 jam, maks 60 mg/kg/hari (beberapa pedoman hingga 75 mg/kg/hari), tidak lebih dari 4 g.', 'Child 10–15 mg/kg every 4–6 h, max 60 mg/kg/day (some guidance up to 75 mg/kg/day), never above 4 g.'),
    R('ok', 'Analgesik pilihan untuk ibu hamil, menyusui, anak, dan pasien dengan kontraindikasi NSAID.', 'Analgesic of choice in pregnancy, breastfeeding, children and when NSAIDs are contraindicated.'),
    R('warn', 'Gangguan hati; cek parasetamol di obat kombinasi (obat flu) agar tidak dobel.', 'Liver disease; check combination products (cold remedies) to avoid double dosing.'),
  ], src: ['Carrasco-Labra A et al. JADA 2024;155(2):102–117'] },
  { id: 'an-combo', cat: 'analg', kw: ['kombinasi', 'combination', 'opioid', 'kodein', 'codeine', 'tramadol', 'pasca ekstraksi'], t: B('Ibuprofen + parasetamol (lini pertama)', 'Ibuprofen + paracetamol (first line)'), rows: [
    R('dose', 'Ibuprofen 400 mg + parasetamol 500–1.000 mg tiap 6–8 jam, tanpa melewati batas harian masing-masing.', 'Ibuprofen 400 mg + paracetamol 500–1,000 mg every 6–8 h, within each drug\'s daily limit.'),
    R('ok', 'Lini pertama untuk nyeri pasca ekstraksi dan nyeri dental akut; lebih baik daripada opioid.', 'First line for post-extraction and acute dental pain; better than opioids.'),
    R('no', 'Kodein dan tramadol pada anak < 12 tahun dan ibu menyusui.', 'Codeine and tramadol in children under 12 and breastfeeding mothers.'),
  ], src: ['Carrasco-Labra A et al. JADA 2024;155(2):102–117', 'Moore PA et al. JADA 2018;149(4):256–265'] },
  { id: 'an-mef', cat: 'analg', kw: ['mefenamic', 'asam mefenamat', 'ponstan'], t: B('Asam mefenamat', 'Mefenamic acid'), rows: [
    R('dose', '500 mg dosis awal, lalu 250 mg tiap 6 jam bila perlu; maksimal 7 hari.', '500 mg first dose, then 250 mg every 6 h as needed; no longer than 7 days.'),
    R('warn', 'Kontraindikasi sama dengan NSAID lain; risiko gangguan lambung, ginjal, dan diare.', 'Same contraindications as other NSAIDs; GI, renal and diarrhoea risk.'),
    R('info', 'Sering diresepkan di Indonesia; bukti untuk nyeri dental lebih sedikit dibanding ibuprofen.', 'Commonly prescribed in Indonesia; less evidence for dental pain than ibuprofen.'),
  ], src: ['Label produk / product label'] },
  { id: 'an-asp', cat: 'analg', kw: ['aspirin', 'asetosal', 'reye', 'antiplatelet'], t: B('Aspirin', 'Aspirin'), rows: [
    R('no', 'Anak dan remaja < 16 tahun (sindrom Reye). Bukan analgesik pilihan untuk bedah karena meningkatkan perdarahan.', 'Children and teenagers under 16 (Reye syndrome). Not a good surgical analgesic because it increases bleeding.'),
    R('info', 'Pasien yang minum aspirin dosis rendah untuk jantung: jangan dihentikan untuk ekstraksi sederhana; atasi perdarahan secara lokal.', 'Patients on low-dose cardiac aspirin: do not stop it for simple extractions; control bleeding locally.'),
  ], src: [LF] },

  /* ---------- Medically compromised ---------- */
  { id: 'mc-ht', cat: 'medcomp', kw: ['hipertensi', 'hypertension', 'tekanan darah', 'blood pressure', 'amlodipin'], t: B('Hipertensi', 'Hypertension'), rows: [
    R('info', 'Ukur tekanan darah setiap kunjungan.', 'Measure blood pressure at every visit.'),
    R('ok', 'TD < 180/110 mmHg: perawatan dental umumnya boleh; kurangi stres, sesi singkat, batasi epinefrin (0,04 mg pada penyakit jantung), aspirasi.', 'BP < 180/110 mmHg: dental care is generally fine; reduce stress, keep visits short, limit epinephrine (0.04 mg in cardiac disease), aspirate.'),
    R('no', 'TD ≥ 180/110 mmHg: tunda perawatan elektif dan rujuk; tindakan darurat seminimal mungkin setelah konsultasi.', 'BP ≥ 180/110 mmHg: defer elective care and refer; keep urgent care minimal after consultation.'),
    R('warn', 'Hipotensi ortostatik: dudukkan pasien perlahan sebelum berdiri. NSAID jangka panjang menurunkan efek antihipertensi. Penghambat kanal kalsium (amlodipin, nifedipin) → pembesaran gingiva.', 'Orthostatic hypotension: sit the patient up slowly. Long-term NSAIDs blunt antihypertensives. Calcium channel blockers (amlodipine, nifedipine) → gingival enlargement.'),
  ], src: [LF, 'Whelton PK et al. ACC/AHA hypertension guideline 2017'] },
  { id: 'mc-dm', cat: 'medcomp', kw: ['diabetes', 'DM', 'gula darah', 'blood glucose', 'GDS', 'HbA1c', 'metformin', 'insulin'], t: B('Diabetes melitus', 'Diabetes mellitus'), rows: [
    R('info', 'Tanyakan obat, makan terakhir, dan kontrol gula (HbA1c). Cek GDS sebelum tindakan bedah.', 'Ask about medication, last meal and control (HbA1c). Check blood glucose before surgery.'),
    R('ok', 'Terkontrol baik (HbA1c < 7%): perawatan seperti biasa; jadwalkan pagi setelah sarapan dan minum obat.', 'Well controlled (HbA1c < 7%): routine care; book mornings after breakfast and medication.'),
    R('warn', 'Tidak terkontrol: risiko infeksi dan penyembuhan lambat. Banyak protokol RS menunda bedah elektif bila GDS ≥ 200 mg/dL; ikuti protokol institusi dan konsultasi dokter.', 'Uncontrolled: infection and slow healing risk. Many hospital protocols defer elective surgery at random glucose ≥ 200 mg/dL; follow your institution and consult the physician.'),
    R('warn', 'Hipoglikemia (gemetar, berkeringat, bingung): siapkan 15–20 g gula.', 'Hypoglycaemia (shaking, sweating, confusion): keep 15–20 g of sugar ready.'),
    R('info', 'Periodontitis dan DM saling memengaruhi; perawatan periodontal membantu kontrol glikemik.', 'Periodontitis and diabetes affect each other; periodontal care helps glycaemic control.'),
  ], src: [LF] },
  { id: 'mc-anticoag', cat: 'medcomp', kw: ['warfarin', 'INR', 'antikoagulan', 'anticoagulant', 'DOAC', 'rivaroxaban', 'apixaban', 'dabigatran', 'clopidogrel', 'antiplatelet', 'perdarahan', 'bleeding'], t: B('Antikoagulan & antiplatelet', 'Anticoagulants & antiplatelets'), rows: [
    R('ok', 'Warfarin: jangan dihentikan rutin; cek INR idealnya ≤ 24 jam (maks 72 jam) sebelum tindakan. INR ≤ 3,5 (beberapa pedoman hingga 4): ekstraksi sederhana dengan hemostasis lokal (tampon, oxidized cellulose/gelatin sponge, jahitan, kumur asam traneksamat).', 'Warfarin: do not stop routinely; check INR ideally within 24 h (max 72 h). INR ≤ 3.5 (some guidance up to 4): simple extraction with local haemostasis (pressure, oxidised cellulose/gelatin sponge, sutures, tranexamic acid mouthwash).'),
    R('ok', 'Antiplatelet (aspirin, klopidogrel, dual antiplatelet): jangan dihentikan; atasi perdarahan secara lokal.', 'Antiplatelets (aspirin, clopidogrel, dual therapy): do not stop; manage bleeding locally.'),
    R('warn', 'DOAC (rivaroksaban, apiksaban, dabigatran): umumnya tidak dihentikan; untuk tindakan berisiko perdarahan lebih tinggi, diskusikan penundaan/melewatkan dosis pagi dengan dokter. Jadwalkan pagi, batasi area tindakan per kunjungan.', 'DOACs (rivaroxaban, apixaban, dabigatran): usually not stopped; for higher bleeding-risk procedures discuss delaying or skipping the morning dose with the prescriber. Book mornings and limit the treated area per visit.'),
    R('no', 'Jangan menghentikan antikoagulan tanpa konsultasi dokter yang meresepkan. Hindari NSAID; metronidazol, azol, dan makrolida meningkatkan INR warfarin.', 'Never stop an anticoagulant without the prescriber. Avoid NSAIDs; metronidazole, azoles and macrolides raise warfarin INR.'),
  ], src: ['SDCEP, Management of Dental Patients Taking Anticoagulants or Antiplatelet Drugs, 2nd ed. (2022)', LF] },
  { id: 'mc-heart', cat: 'medcomp', kw: ['jantung', 'heart', 'angina', 'infark', 'stroke', 'pacemaker', 'pacu jantung'], t: B('Penyakit jantung', 'Heart disease'), rows: [
    R('warn', 'Infark miokard/stroke < 6 bulan, angina tidak stabil, gagal jantung atau aritmia tak terkontrol: hanya perawatan darurat setelah konsultasi.', 'MI/stroke < 6 months, unstable angina, uncontrolled heart failure or arrhythmia: urgent care only, after consultation.'),
    R('ok', 'Angina stabil: sesi singkat, kurangi stres, siapkan nitrogliserin sublingual, batasi epinefrin 0,04 mg.', 'Stable angina: short visits, reduce stress, have sublingual nitroglycerin ready, limit epinephrine to 0.04 mg.'),
    R('info', 'Pacu jantung/ICD: konsultasi bila memakai elektrokauter; scaler ultrasonik umumnya aman untuk alat modern.', 'Pacemaker/ICD: consult before electrocautery; ultrasonic scalers are generally safe with modern devices.'),
    R('info', 'Profilaksis endokarditis hanya untuk risiko tertinggi (lihat kartu AHA 2021).', 'Endocarditis prophylaxis only for the highest-risk group (see the AHA 2021 card).'),
  ], src: [LF] },
  { id: 'mc-bisph', cat: 'medcomp', kw: ['bisfosfonat', 'bisphosphonate', 'MRONJ', 'osteonekrosis', 'denosumab', 'zoledronat', 'alendronat'], t: B('Bisfosfonat & antiresorptif (MRONJ)', 'Bisphosphonates & antiresorptives (MRONJ)'), rows: [
    R('info', 'Risiko MRONJ jauh lebih tinggi pada dosis onkologi (zoledronat IV, denosumab: ± 1–5%) dibanding dosis osteoporosis oral (± 0,02–0,05%).', 'MRONJ risk is much higher with oncology dosing (IV zoledronate, denosumab: about 1–5%) than oral osteoporosis dosing (about 0.02–0.05%).'),
    R('ok', 'Utamakan perawatan non-bedah (PSA, tumpatan, scaling). Idealnya bedah dental selesai sebelum terapi dimulai.', 'Prefer non-surgical care (root canal, fillings, scaling). Ideally finish dental surgery before therapy starts.'),
    R('warn', 'Bila ekstraksi perlu: atraumatik, penutupan primer, kumur klorheksidin, kontrol berkala. Drug holiday masih kontroversial: konsultasi dokter.', 'If extraction is needed: atraumatic technique, primary closure, chlorhexidine rinse, follow-up. Drug holidays remain controversial: consult the physician.'),
    R('no', 'Hindari ekstraksi elektif dan implan pada pasien dosis onkologi bila ada alternatif.', 'Avoid elective extractions and implants in oncology-dose patients when alternatives exist.'),
  ], src: ['Ruggiero SL et al. AAOMS Position Paper on MRONJ, J Oral Maxillofac Surg 2022;80:920–943'] },
  { id: 'mc-rt', cat: 'medcomp', kw: ['radioterapi', 'radiotherapy', 'osteoradionekrosis', 'osteoradionecrosis', 'ORN', 'kanker'], t: B('Radioterapi kepala-leher', 'Head and neck radiotherapy'), rows: [
    R('ok', 'Ekstraksi gigi berprognosis buruk idealnya ≥ 2 minggu sebelum radioterapi.', 'Extract hopeless teeth ideally ≥ 2 weeks before radiotherapy.'),
    R('no', 'Setelah radioterapi: hindari ekstraksi di area teradiasi bila ada alternatif (risiko osteoradionekrosis); bila perlu, konsultasi spesialis.', 'After radiotherapy: avoid extractions in the irradiated field when alternatives exist (osteoradionecrosis risk); consult a specialist if needed.'),
    R('info', 'Fluor topikal harian (tray), pantau karies radiasi, xerostomia, kandidiasis, trismus.', 'Daily topical fluoride (trays); watch for radiation caries, xerostomia, candidiasis, trismus.'),
  ], src: [LF] },
  { id: 'mc-renal', cat: 'medcomp', kw: ['ginjal', 'kidney', 'renal', 'CKD', 'hemodialisis', 'dialysis'], t: B('Gangguan ginjal & hemodialisis', 'Kidney disease & haemodialysis'), rows: [
    R('no', 'Hindari NSAID.', 'Avoid NSAIDs.'),
    R('warn', 'Sesuaikan dosis/interval obat yang diekskresi ginjal (mis. amoksisilin pada GFR 10–30 mL/menit: 250–500 mg tiap 12 jam).', 'Adjust renally cleared drugs (e.g. amoxicillin at GFR 10–30 mL/min: 250–500 mg every 12 h).'),
    R('ok', 'Hemodialisis: rawat di hari setelah dialisis; jangan ukur TD atau pasang infus di lengan dengan fistula AV.', 'Haemodialysis: treat the day after dialysis; never take BP or place lines on the AV-fistula arm.'),
    R('info', 'Parasetamol adalah analgesik pilihan.', 'Paracetamol is the analgesic of choice.'),
  ], src: [LF] },
  { id: 'mc-asthma', cat: 'medcomp', kw: ['asma', 'asthma', 'inhaler', 'salbutamol', 'sulfit'], t: B('Asma', 'Asthma'), rows: [
    R('ok', 'Minta pasien membawa inhaler (salbutamol) dan letakkan di dekatnya; rawat saat asma terkontrol; kurangi stres.', 'Ask the patient to bring their reliever inhaler and keep it close; treat when controlled; reduce stress.'),
    R('no', 'NSAID dan aspirin pada asma yang sensitif aspirin.', 'NSAIDs and aspirin in aspirin-sensitive asthma.'),
    R('warn', 'Larutan anestesi dengan vasokonstriktor mengandung sulfit: hati-hati pada alergi sulfit.', 'Anaesthetics with vasoconstrictor contain sulfites: caution in sulfite allergy.'),
  ], src: [LF] },
  { id: 'mc-hep', cat: 'medcomp', kw: ['hepatitis', 'hati', 'liver', 'sirosis', 'cirrhosis'], t: B('Penyakit hati / hepatitis', 'Liver disease / hepatitis'), rows: [
    R('warn', 'Risiko perdarahan: cek trombosit dan INR sebelum bedah. Obat yang dimetabolisme hati dengan dosis minimal; batasi parasetamol (± 2–3 g/hari); hindari NSAID pada sirosis.', 'Bleeding risk: check platelets and INR before surgery. Minimal doses of hepatically cleared drugs; limit paracetamol (about 2–3 g/day); avoid NSAIDs in cirrhosis.'),
    R('info', 'Terapkan kewaspadaan standar pada semua pasien.', 'Apply standard precautions for every patient.'),
  ], src: [LF] },
  { id: 'mc-epi', cat: 'medcomp', kw: ['epilepsi', 'epilepsy', 'kejang', 'seizure', 'fenitoin', 'phenytoin', 'valproat'], t: B('Epilepsi', 'Epilepsy'), rows: [
    R('info', 'Tanyakan jenis, frekuensi, pemicu kejang, dan kepatuhan obat; jadwalkan setelah minum obat.', 'Ask about seizure type, frequency, triggers and adherence; book after medication.'),
    R('warn', 'Fenitoin → pembesaran gingiva; valproat → trombositopenia (waspada perdarahan).', 'Phenytoin → gingival enlargement; valproate → thrombocytopenia (bleeding).'),
    R('info', 'Penanganan kejang di kursi dental: lihat kartu kegawatdaruratan.', 'Managing a seizure in the chair: see the emergency card.'),
  ], src: [LF] },

  /* ---------- Pregnancy, breastfeeding, children ---------- */
  { id: 'pg-preg', cat: 'preg', kw: ['hamil', 'pregnant', 'pregnancy', 'kehamilan', 'trimester', 'ibu hamil'], t: B('Pasien hamil', 'Pregnant patients'), rows: [
    R('ok', 'Trimester II paling ideal untuk perawatan elektif; perawatan darurat (nyeri, infeksi) boleh di trimester mana pun.', 'Second trimester is best for elective care; urgent care (pain, infection) is fine in any trimester.'),
    R('warn', 'Trimester III: sesi singkat, posisi agak miring ke kiri (ganjal pinggul kanan) untuk mencegah sindrom hipotensi supine.', 'Third trimester: short visits, tilt to the left (wedge under the right hip) to prevent supine hypotension.'),
    R('ok', 'Radiograf dengan apron timbal dan pelindung tiroid bila perlu untuk diagnosis.', 'Radiographs with lead apron and thyroid collar when needed for diagnosis.'),
    R('ok', 'Relatif aman: lidokain + epinefrin, parasetamol, amoksisilin, penisilin, sefaleksin, klindamisin, azitromisin.', 'Generally safe: lidocaine + epinephrine, paracetamol, amoxicillin, penicillin, cephalexin, clindamycin, azithromycin.'),
    R('warn', 'NSAID: hindari mulai usia kehamilan 20 minggu. Artikain, mepivakain, bupivakain: pilihan kedua. Prilokain + felipresin: hindari.', 'NSAIDs: avoid from 20 weeks. Articaine, mepivacaine, bupivacaine: second choice. Prilocaine + felypressin: avoid.'),
    R('no', 'Tetrasiklin/doksisiklin (diskolorasi gigi janin), aspirin dosis analgesik, metronidazol pada trimester I, benzodiazepin.', 'Tetracycline/doxycycline (fetal tooth staining), analgesic-dose aspirin, metronidazole in the first trimester, benzodiazepines.'),
  ], src: ['ACOG Committee Opinion No. 569 (2013, reaffirmed)', 'FDA Drug Safety Communication on NSAIDs at 20 weeks (2020)', LF] },
  { id: 'pg-lact', cat: 'preg', kw: ['menyusui', 'breastfeeding', 'laktasi', 'lactation', 'ASI'], t: B('Ibu menyusui', 'Breastfeeding'), rows: [
    R('ok', 'Umumnya aman: lidokain, parasetamol, ibuprofen, amoksisilin, sefaleksin, azitromisin; klindamisin (pantau diare pada bayi).', 'Generally compatible: lidocaine, paracetamol, ibuprofen, amoxicillin, cephalexin, azithromycin; clindamycin (watch the infant for diarrhoea).'),
    R('warn', 'Metronidazol dosis tunggal 2 g: tunda menyusui 12–24 jam.', 'Single 2 g metronidazole dose: pause breastfeeding for 12–24 h.'),
    R('no', 'Kodein dan tramadol (depresi napas bayi), aspirin dosis tinggi.', 'Codeine and tramadol (infant respiratory depression), high-dose aspirin.'),
  ], src: [LF, 'LactMed (NIH)'] },
  { id: 'pg-ped', cat: 'preg', kw: ['anak', 'child', 'children', 'pediatric', 'pedo', 'dosis anak'], t: B('Pasien anak', 'Children'), rows: [
    R('info', 'Hitung semua dosis dari berat badan dan jangan melebihi dosis dewasa.', 'Calculate every dose from body weight and never exceed the adult dose.'),
    R('no', 'Aspirin (< 16 tahun), tetrasiklin/doksisiklin (< 8 tahun), kodein dan tramadol (< 12 tahun), bupivakain.', 'Aspirin (< 16 years), tetracycline/doxycycline (< 8 years), codeine and tramadol (< 12 years), bupivacaine.'),
    R('warn', 'Anestesi lokal: batas cepat terlampaui (anak 15 kg: lidokain 2% + epinefrin ≈ 105 mg ≈ 2,9 karpul). Ingatkan risiko menggigit bibir/lidah setelah anestesi.', 'Local anaesthetic limits are easy to exceed (15 kg child: lidocaine 2% + epinephrine ≈ 105 mg ≈ 2.9 cartridges). Warn about lip/tongue biting afterwards.'),
    R('ok', 'Artikain boleh untuk anak ≥ 4 tahun.', 'Articaine is acceptable from age 4.'),
  ], src: [MAL, 'AAPD Reference Manual 2024–2025'] },

  /* ---------- Treatment indications ---------- */
  { id: 'in-exo', cat: 'ind', kw: ['ekstraksi', 'extraction', 'cabut', 'pencabutan', 'kontraindikasi', 'indikasi'], t: B('Ekstraksi gigi', 'Tooth extraction'), rows: [
    R('ok', 'Karies luas yang tidak dapat direstorasi; nekrosis pulpa atau pulpitis ireversibel yang tidak dapat dirawat endodontik.', 'Extensive caries beyond restoration; pulp necrosis or irreversible pulpitis not amenable to endodontics.'),
    R('ok', 'Penyakit periodontal berat; alasan ortodonti; gigi malposisi, supernumerari, atau impaksi bermasalah; fraktur akar; persiapan prostetik; gigi di garis fraktur rahang; sebelum radioterapi; gigi terkait lesi patologis.', 'Severe periodontal disease; orthodontic reasons; malposed, supernumerary or problematic impacted teeth; root fracture; pre-prosthetic; teeth in a jaw fracture line; before radiotherapy; teeth associated with pathology.'),
    R('warn', 'Kontraindikasi relatif sistemik: DM, gagal ginjal, leukemia/limfoma, atau penyakit jantung tak terkontrol (IM baru, angina tidak stabil, aritmia, hipertensi berat); gangguan perdarahan berat; antikoagulan dengan INR di luar rentang aman; kehamilan trimester I dan III (elektif).', 'Relative systemic contraindications: uncontrolled diabetes, renal failure, leukaemia/lymphoma or cardiac disease (recent MI, unstable angina, arrhythmia, severe hypertension); severe bleeding disorders; anticoagulation with INR outside the safe range; first and third trimester (elective).'),
    R('no', 'Kontraindikasi lokal: gigi di area yang pernah diradiasi, gigi di dalam massa tumor ganas (rujuk/biopsi), perikoronitis berat (atasi dulu sebelum ekstraksi M3).', 'Local contraindications: teeth in irradiated bone, teeth within a malignant tumour (refer/biopsy), severe pericoronitis (treat before third molar removal).'),
    R('info', 'Abses dentoalveolar akut bukan kontraindikasi mutlak; ekstraksi membantu drainase bila anestesi efektif tercapai.', 'An acute dentoalveolar abscess is not an absolute contraindication; extraction helps drainage when anaesthesia is effective.'),
  ], src: [HUPP] },
  { id: 'in-psa', cat: 'ind', kw: ['PSA', 'perawatan saluran akar', 'root canal', 'endodontik', 'endodontic', 'RCT'], t: B('Perawatan saluran akar (gigi permanen)', 'Root canal treatment (permanent teeth)'), rows: [
    R('ok', 'Pulpitis ireversibel, nekrosis pulpa, periodontitis apikalis, abses apikal; PSA elektif untuk keperluan prostetik (pasak). Gigi masih dapat direstorasi dan dukungan periodontal cukup.', 'Irreversible pulpitis, pulp necrosis, apical periodontitis, apical abscess; elective RCT for prosthetic needs (post). Tooth restorable with adequate periodontal support.'),
    R('no', 'Gigi tidak dapat direstorasi, fraktur akar vertikal, dukungan periodontal tidak memadai (mobilitas derajat 3, kehilangan tulang berat), gigi tidak strategis, resorpsi akar luas.', 'Non-restorable tooth, vertical root fracture, inadequate periodontal support (mobility grade 3, severe bone loss), non-strategic tooth, extensive root resorption.'),
    R('warn', 'Kurvatur berat, saluran terkalsifikasi, akses terbatas (trismus), pasien tidak kooperatif: pertimbangkan rujukan atau alternatif.', 'Severe curvature, calcified canals, limited access (trismus), uncooperative patient: consider referral or alternatives.'),
  ], src: ['Berman & Hargreaves, Cohen\'s Pathways of the Pulp, 12th ed. (2021)'] },
  { id: 'in-pulpotomy', cat: 'ind', kw: ['pulpotomi', 'pulpotomy', 'gigi sulung', 'primary tooth', 'MTA', 'formokresol', 'SSC'], t: B('Pulpotomi gigi sulung', 'Pulpotomy in primary teeth'), rows: [
    R('ok', 'Gigi sulung vital dengan pulpa terbuka karena karies/trauma, pulpa normal atau pulpitis reversibel; perdarahan pulpa radikular berhenti dalam ± 5 menit setelah amputasi; gigi dapat direstorasi.', 'Vital primary tooth with carious/traumatic exposure, normal pulp or reversible pulpitis; radicular bleeding stops within about 5 min after amputation; restorable tooth.'),
    R('no', 'Nyeri spontan/pulpitis ireversibel, pembengkakan atau fistula, mobilitas patologis, radiolusensi furkasi/periapikal, resorpsi internal atau eksternal patologis, perdarahan tidak berhenti, gigi hampir tanggal.', 'Spontaneous pain/irreversible pulpitis, swelling or sinus tract, pathological mobility, furcal/periapical radiolucency, pathological internal or external resorption, uncontrolled bleeding, tooth near exfoliation.'),
    R('info', 'Medikamen: MTA atau kalsium silikat (keberhasilan tinggi), ferric sulfate, NaOCl; formokresol makin dibatasi. Restorasi akhir: mahkota stainless steel dianjurkan.', 'Medicaments: MTA or calcium silicates (high success), ferric sulfate, NaOCl; formocresol increasingly restricted. Final restoration: stainless steel crown preferred.'),
  ], src: ['AAPD, Pulp Therapy for Primary and Immature Permanent Teeth, Reference Manual 2024–2025', 'McDonald & Avery\'s Dentistry for the Child and Adolescent, 11th ed. (2022)'] },
  { id: 'in-pulpectomy', cat: 'ind', kw: ['pulpektomi', 'pulpectomy', 'gigi sulung', 'ZOE', 'Vitapex', 'Metapex'], t: B('Pulpektomi gigi sulung', 'Pulpectomy in primary teeth'), rows: [
    R('ok', 'Pulpitis ireversibel atau nekrosis pada gigi sulung yang dapat direstorasi, dengan akar masih cukup panjang (resorpsi fisiologis minimal), terutama bila gigi penting untuk menjaga ruang.', 'Irreversible pulpitis or necrosis in a restorable primary tooth with adequate root length (minimal physiological resorption), especially when needed for space maintenance.'),
    R('no', 'Tidak dapat direstorasi, perforasi dasar kamar pulpa, resorpsi internal luas, resorpsi akar lebih dari 1/3, lesi periapikal yang melibatkan benih gigi permanen, gigi segera tanggal.', 'Non-restorable, perforated pulp floor, extensive internal resorption, root resorption beyond one third, periapical lesion involving the permanent successor, imminent exfoliation.'),
    R('info', 'Bahan pengisi resorbable: pasta ZOE atau iodoform-Ca(OH)₂. Jangan memakai gutta-percha.', 'Resorbable fillers: ZOE paste or iodoform-Ca(OH)₂ paste. Do not use gutta-percha.'),
  ], src: ['AAPD Reference Manual 2024–2025', 'McDonald & Avery\'s Dentistry for the Child and Adolescent, 11th ed. (2022)'] },
  { id: 'in-fs', cat: 'ind', kw: ['sealant', 'fissure', 'fisur', 'pencegahan', 'prevention'], t: B('Pit & fissure sealant', 'Pit & fissure sealant'), rows: [
    R('ok', 'Pit dan fisur dalam pada gigi berisiko karies (terutama molar permanen baru erupsi); karies email non-kavitas pada fisur.', 'Deep pits and fissures in caries-prone teeth (especially newly erupted permanent molars); non-cavitated enamel lesions in fissures.'),
    R('warn', 'Gigi belum erupsi sempurna atau sulit diisolasi: pertimbangkan sealant GIC.', 'Partly erupted or hard-to-isolate teeth: consider a glass-ionomer sealant.'),
    R('no', 'Karies dentin/kavitas (lakukan restorasi).', 'Dentine caries or cavitation (restore instead).'),
  ], src: ['Wright JT et al. AAPD/ADA sealant guideline, JADA 2016;147(8):672–682'] },

  /* ---------- Diagnosis & classification ---------- */
  { id: 'dx-aae', cat: 'dx', kw: ['diagnosis pulpa', 'pulpal', 'periapikal', 'periapical', 'AAE', 'pulpitis', 'nekrosis', 'abses'], t: B('Diagnosis pulpa & periapikal (AAE)', 'Pulpal & periapical diagnosis (AAE)'), tbl: { head: [B('Diagnosis', 'Diagnosis'), B('Ciri utama', 'Key findings')], rows: [
    [B('Pulpitis reversibel', 'Reversible pulpitis'), B('Ngilu terhadap dingin/manis yang hilang cepat setelah stimulus dihilangkan.', 'Sensitivity to cold/sweet that fades quickly once the stimulus is removed.')],
    [B('Pulpitis ireversibel simtomatik', 'Symptomatic irreversible pulpitis'), B('Nyeri tajam menetap (> 30 detik) setelah stimulus, nyeri spontan, nyeri alih.', 'Lingering pain (> 30 s) after the stimulus, spontaneous or referred pain.')],
    [B('Pulpitis ireversibel asimtomatik', 'Asymptomatic irreversible pulpitis'), B('Karies dalam yang akan mengenai pulpa tanpa keluhan.', 'Deep caries likely to expose the pulp, no symptoms.')],
    [B('Nekrosis pulpa', 'Pulp necrosis'), B('Tes vitalitas negatif.', 'No response to pulp tests.')],
    [B('Periodontitis apikalis simtomatik', 'Symptomatic apical periodontitis'), B('Nyeri saat menggigit/perkusi, dengan atau tanpa radiolusensi.', 'Pain on biting/percussion, with or without radiolucency.')],
    [B('Periodontitis apikalis asimtomatik', 'Asymptomatic apical periodontitis'), B('Radiolusensi apikal tanpa gejala.', 'Apical radiolucency without symptoms.')],
    [B('Abses apikalis akut', 'Acute apical abscess'), B('Onset cepat, nyeri spontan, bengkak, kadang demam.', 'Rapid onset, spontaneous pain, swelling, sometimes fever.')],
    [B('Abses apikalis kronis', 'Chronic apical abscess'), B('Onset bertahap, sedikit/tanpa nyeri, ada sinus tract.', 'Gradual onset, little or no pain, sinus tract present.')],
    [B('Osteitis kondensasi', 'Condensing osteitis'), B('Radiopasitas difus di sekitar apeks.', 'Diffuse periapical radiopacity.')],
  ] }, src: ['AAE Consensus Conference on Diagnostic Terminology, J Endod 2009;35(12):1634'] },
  { id: 'dx-perio', cat: 'dx', kw: ['periodontitis', 'staging', 'grading', 'AAP', 'EFP', 'CAL', 'perio', 'kompre'], t: B('Staging & grading periodontitis (AAP/EFP 2017)', 'Periodontitis staging & grading (AAP/EFP 2017)'), tbl: { head: [B('Stage', 'Stage'), B('CAL interdental terparah', 'Worst interdental CAL'), B('Kehilangan tulang', 'Bone loss'), B('Kompleksitas', 'Complexity')], rows: [
    [B('I', 'I'), B('1–2 mm', '1–2 mm'), B('< 15%', '< 15%'), B('PD ≤ 4 mm, horizontal', 'PD ≤ 4 mm, horizontal')],
    [B('II', 'II'), B('3–4 mm', '3–4 mm'), B('15–33%', '15–33%'), B('PD ≤ 5 mm, horizontal', 'PD ≤ 5 mm, horizontal')],
    [B('III', 'III'), B('≥ 5 mm', '≥ 5 mm'), B('Sampai 1/3 tengah akar atau lebih; gigi hilang karena perio ≤ 4', 'Into the middle third or beyond; ≤ 4 teeth lost to perio'), B('PD ≥ 6 mm, defek vertikal ≥ 3 mm, furkasi kelas II/III', 'PD ≥ 6 mm, vertical defect ≥ 3 mm, furcation class II/III')],
    [B('IV', 'IV'), B('≥ 5 mm', '≥ 5 mm'), B('Seperti III; gigi hilang ≥ 5', 'As III; ≥ 5 teeth lost'), B('Disfungsi mastikasi, kolaps gigitan, < 20 gigi tersisa', 'Masticatory dysfunction, bite collapse, < 20 teeth remaining')],
  ] }, rows: [
    R('info', 'Grade A (lambat): % kehilangan tulang / usia < 0,25; tidak merokok, tanpa DM.', 'Grade A (slow): % bone loss / age < 0.25; non-smoker, no diabetes.'),
    R('info', 'Grade B (sedang): 0,25–1,0; merokok < 10 batang/hari; HbA1c < 7% pada DM.', 'Grade B (moderate): 0.25–1.0; < 10 cigarettes/day; HbA1c < 7% in diabetes.'),
    R('info', 'Grade C (cepat): > 1,0; merokok ≥ 10 batang/hari; HbA1c ≥ 7%.', 'Grade C (rapid): > 1.0; ≥ 10 cigarettes/day; HbA1c ≥ 7%.'),
  ], src: ['Tonetti MS, Greenwell H, Kornman KS. J Periodontol 2018;89(Suppl 1):S159–S172'] },
  { id: 'dx-mob', cat: 'dx', kw: ['mobilitas', 'mobility', 'goyang', 'furkasi', 'furcation', 'Miller', 'Glickman'], t: B('Mobilitas gigi & keterlibatan furkasi', 'Tooth mobility & furcation involvement'), rows: [
    R('info', 'Miller 1: gerak sedikit lebih dari normal. 2: gerak mahkota hingga 1 mm ke segala arah. 3: > 1 mm dan/atau bisa ditekan vertikal atau berotasi.', 'Miller 1: first sign of movement beyond normal. 2: crown moves up to 1 mm in any direction. 3: > 1 mm and/or vertical depressibility or rotation.'),
    R('info', 'Glickman I: furkasi teraba, belum ada kehilangan tulang interradikular yang nyata. II: probe masuk tetapi tidak tembus. III: tembus, masih tertutup jaringan lunak. IV: tembus dan terlihat (resesi).', 'Glickman I: incipient, no obvious interradicular bone loss. II: probe enters but not through. III: through-and-through, covered by soft tissue. IV: through-and-through and visible (recession).'),
  ], src: ['Newman and Carranza\'s Clinical Periodontology, 13th ed. (2018)'] },
  { id: 'dx-black', cat: 'dx', kw: ['Black', 'kavitas', 'cavity', 'kelas', 'class', 'tumpatan', 'restoration'], t: B('Klasifikasi kavitas G.V. Black', 'G.V. Black cavity classification'), tbl: { head: [B('Kelas', 'Class'), B('Lokasi', 'Location')], rows: [
    [B('I', 'I'), B('Pit & fisur: oklusal gigi posterior, pit bukal/lingual molar, palatal insisivus atas', 'Pits & fissures: occlusal of posterior teeth, buccal/lingual pits of molars, palatal of upper incisors')],
    [B('II', 'II'), B('Proksimal gigi posterior', 'Proximal surfaces of posterior teeth')],
    [B('III', 'III'), B('Proksimal gigi anterior tanpa melibatkan sudut insisal', 'Proximal of anterior teeth, incisal angle intact')],
    [B('IV', 'IV'), B('Proksimal gigi anterior melibatkan sudut insisal', 'Proximal of anterior teeth including the incisal angle')],
    [B('V', 'V'), B('Sepertiga servikal permukaan fasial atau lingual', 'Cervical third of facial or lingual surfaces')],
    [B('VI', 'VI'), B('Tepi insisal anterior atau ujung tonjol posterior', 'Incisal edges or cusp tips')],
  ] }, src: ['Sturdevant\'s Art and Science of Operative Dentistry, 7th ed. (2019)'] },
  { id: 'dx-kennedy', cat: 'dx', kw: ['Kennedy', 'Applegate', 'GTSL', 'RPD', 'prosto', 'gigi tiruan'], t: B('Klasifikasi Kennedy & aturan Applegate', 'Kennedy classification & Applegate rules'), tbl: { head: [B('Kelas', 'Class'), B('Daerah tak bergigi', 'Edentulous area')], rows: [
    [B('I', 'I'), B('Bilateral di posterior gigi asli (free-end bilateral)', 'Bilateral, posterior to the remaining teeth (bilateral free end)')],
    [B('II', 'II'), B('Unilateral di posterior gigi asli (free-end unilateral)', 'Unilateral, posterior to the remaining teeth (unilateral free end)')],
    [B('III', 'III'), B('Unilateral, dibatasi gigi di anterior dan posterior', 'Unilateral, bounded by teeth in front and behind')],
    [B('IV', 'IV'), B('Satu daerah di anterior yang melewati garis tengah', 'A single anterior area crossing the midline')],
  ] }, rows: [
    R('info', 'Klasifikasi dibuat setelah ekstraksi yang direncanakan. M3 hilang dan tidak diganti diabaikan; M3 yang dipakai sebagai penyangga diperhitungkan; M2 hilang dan tidak diganti diabaikan.', 'Classify after planned extractions. A missing third molar not replaced is ignored; a third molar used as an abutment counts; a missing second molar not replaced is ignored.'),
    R('info', 'Daerah tak bergigi paling posterior menentukan kelas; daerah lain = modifikasi (dihitung jumlahnya, bukan luasnya). Kelas IV tidak memiliki modifikasi.', 'The most posterior edentulous area sets the class; other areas are modifications (count them, not their size). Class IV has no modifications.'),
  ], src: ['Carr & Brown, McCracken\'s Removable Partial Prosthodontics, 13th ed. (2016)'] },
  { id: 'dx-angle', cat: 'dx', kw: ['Angle', 'maloklusi', 'malocclusion', 'orto', 'orthodontic', 'molar relation'], t: B('Klasifikasi maloklusi Angle', 'Angle malocclusion classification'), tbl: { head: [B('Kelas', 'Class'), B('Hubungan molar pertama', 'First molar relationship')], rows: [
    [B('I (neutroklusi)', 'I (neutrocclusion)'), B('Tonjol mesiobukal M1 atas di groove bukal M1 bawah', 'Upper M1 mesiobuccal cusp in the lower M1 buccal groove')],
    [B('II div. 1 (distoklusi)', 'II div. 1 (distocclusion)'), B('Tonjol mesiobukal M1 atas di mesial groove bukal M1 bawah; insisivus atas proklinasi', 'Upper MB cusp mesial to the lower buccal groove; proclined upper incisors')],
    [B('II div. 2', 'II div. 2'), B('Hubungan molar Kelas II; insisivus sentral atas retroklinasi', 'Class II molars; retroclined upper central incisors')],
    [B('III (mesioklusi)', 'III (mesiocclusion)'), B('Tonjol mesiobukal M1 atas di distal groove bukal M1 bawah', 'Upper MB cusp distal to the lower buccal groove')],
  ] }, src: ['Proffit, Contemporary Orthodontics, 6th ed. (2019)'] },
  { id: 'dx-m3', cat: 'dx', kw: ['impaksi', 'impaction', 'molar ketiga', 'third molar', 'odontektomi', 'Pell', 'Gregory', 'Winter'], t: B('Klasifikasi impaksi M3 (Pell & Gregory, Winter)', 'Third molar impaction (Pell & Gregory, Winter)'), rows: [
    R('info', 'Pell & Gregory kelas: I = ruang antara distal M2 dan ramus cukup untuk lebar M3; II = ruang kurang dari lebar M3; III = M3 seluruhnya di dalam ramus.', 'Pell & Gregory class: I = space between M2 distal and the ramus fits the M3 crown; II = less space than the M3 width; III = M3 entirely within the ramus.'),
    R('info', 'Posisi: A = bidang oklusal M3 setinggi/di atas oklusal M2; B = antara oklusal dan garis servikal M2; C = di bawah garis servikal M2.', 'Position: A = M3 occlusal plane at/above M2 occlusal plane; B = between the occlusal plane and M2 cervical line; C = below the M2 cervical line.'),
    R('info', 'Winter (angulasi): mesioangular (paling sering, relatif mudah), horizontal, vertikal, distoangular (paling sulit di mandibula), bukoversi/linguoversi, terbalik.', 'Winter (angulation): mesioangular (most common, relatively easy), horizontal, vertical, distoangular (hardest in the mandible), buccal/lingual version, inverted.'),
  ], src: [HUPP] },

  /* ---------- Emergencies ---------- */
  { id: 'em-syncope', cat: 'emer', kw: ['sinkop', 'syncope', 'pingsan', 'faint', 'vasovagal'], t: B('Sinkop vasovagal (pingsan)', 'Vasovagal syncope (fainting)'), rows: [
    R('info', 'Tanda: pucat, keringat dingin, pusing, mual, nadi lemah, lalu hilang kesadaran singkat.', 'Signs: pallor, cold sweat, dizziness, nausea, weak pulse, then brief loss of consciousness.'),
    R('ok', 'Hentikan tindakan, keluarkan alat dari mulut; baringkan dengan kaki ditinggikan; longgarkan pakaian; oksigen; cek ABC dan tanda vital. Biasanya pulih dalam 1–2 menit.', 'Stop, remove instruments; lay supine with legs raised; loosen clothing; oxygen; check ABC and vitals. Usually recovers within 1–2 min.'),
    R('warn', 'Tidak sadar lebih dari 1–2 menit atau tidak bernapas normal: panggil bantuan (112 / 119 atau kode darurat RS) dan mulai BLS.', 'Unconscious beyond 1–2 min or not breathing normally: call for help (112 / 119 or the hospital code) and start BLS.'),
  ], src: [MED] },
  { id: 'em-hypo', cat: 'emer', kw: ['hipoglikemia', 'hypoglycaemia', 'hypoglycemia', 'gula darah rendah', 'diabetes'], t: B('Hipoglikemia', 'Hypoglycaemia'), rows: [
    R('info', 'Tanda: lapar, gemetar, berkeringat, takikardia, bingung, perubahan perilaku; GDS < 70 mg/dL.', 'Signs: hunger, tremor, sweating, tachycardia, confusion, behaviour change; glucose < 70 mg/dL.'),
    R('ok', 'Sadar dan bisa menelan: 15–20 g gula cepat (± 150–200 mL jus atau teh manis, 3–4 sendok teh gula, tablet glukosa); cek ulang 15 menit, ulangi bila perlu, lalu beri makanan.', 'Conscious and able to swallow: 15–20 g fast sugar (about 150–200 mL juice or sweet tea, 3–4 teaspoons of sugar, glucose tablets); recheck in 15 min, repeat if needed, then give food.'),
    R('no', 'Tidak sadar: jangan beri apa pun per oral. Panggil bantuan; glukagon 1 mg IM (anak < 25 kg: 0,5 mg) atau dekstrosa IV oleh tenaga terlatih.', 'Unconscious: nothing by mouth. Call for help; glucagon 1 mg IM (child < 25 kg: 0.5 mg) or IV dextrose by trained staff.'),
  ], src: [MED] },
  { id: 'em-anaph', cat: 'emer', kw: ['anafilaksis', 'anaphylaxis', 'alergi', 'allergy', 'epinefrin', 'adrenalin', 'syok'], t: B('Anafilaksis', 'Anaphylaxis'), rows: [
    R('info', 'Tanda: urtikaria, angioedema, mengi/stridor, sesak, hipotensi, kolaps, dengan onset cepat setelah paparan.', 'Signs: urticaria, angioedema, wheeze/stridor, breathlessness, hypotension, collapse, rapidly after exposure.'),
    R('dose', 'Epinefrin 1 mg/mL (1:1.000) IM di paha anterolateral: dewasa dan anak > 12 tahun 0,5 mg (0,5 mL); 6–12 tahun 0,3 mg; < 6 tahun 0,15 mg. Ulangi tiap 5 menit bila belum membaik.', 'Epinephrine 1 mg/mL (1:1,000) IM into the anterolateral thigh: adult and child > 12 years 0.5 mg (0.5 mL); 6–12 years 0.3 mg; < 6 years 0.15 mg. Repeat every 5 min if no improvement.'),
    R('ok', 'Panggil bantuan (112 / 119), baringkan dengan kaki ditinggikan (atau duduk bila sesak), oksigen aliran tinggi, siap BLS.', 'Call for help (112 / 119), lie flat with legs raised (or sit up if breathless), high-flow oxygen, be ready for BLS.'),
    R('info', 'Antihistamin dan kortikosteroid bukan pengganti epinefrin.', 'Antihistamines and steroids do not replace epinephrine.'),
  ], src: ['Resuscitation Council UK, Emergency treatment of anaphylaxis (2021)', MED] },
  { id: 'em-angina', cat: 'emer', kw: ['angina', 'nyeri dada', 'chest pain', 'infark', 'MI', 'nitrogliserin', 'nitroglycerin'], t: B('Nyeri dada (angina / sindrom koroner akut)', 'Chest pain (angina / acute coronary syndrome)'), rows: [
    R('ok', 'Hentikan tindakan, posisi duduk nyaman; nitrogliserin 0,4 mg sublingual, ulangi tiap 5 menit sampai 3 dosis bila TD sistolik > 90 mmHg; oksigen bila saturasi rendah.', 'Stop, sit the patient comfortably; nitroglycerin 0.4 mg sublingual, repeat every 5 min up to 3 doses if systolic BP > 90 mmHg; oxygen if saturation is low.'),
    R('dose', 'Curiga infark dan tidak alergi: aspirin 160–325 mg dikunyah.', 'Suspected MI and no allergy: aspirin 160–325 mg chewed.'),
    R('no', 'Nitrat bila TD sistolik < 90 mmHg atau baru minum penghambat PDE-5 (sildenafil ≤ 24 jam, tadalafil ≤ 48 jam).', 'Nitrates with systolic BP < 90 mmHg or recent PDE-5 inhibitors (sildenafil ≤ 24 h, tadalafil ≤ 48 h).'),
    R('warn', 'Nyeri tidak hilang setelah nitrogliserin: anggap infark, panggil gawat darurat.', 'Pain not relieved by nitroglycerin: treat as MI, call emergency services.'),
  ], src: [MED] },
  { id: 'em-asthma', cat: 'emer', kw: ['serangan asma', 'asthma attack', 'bronkospasme', 'salbutamol', 'sesak'], t: B('Serangan asma', 'Asthma attack'), rows: [
    R('ok', 'Hentikan tindakan, duduk tegak, salbutamol inhaler 2–4 semprotan (bisa hingga 10 dengan spacer), oksigen, tenangkan pasien.', 'Stop, sit upright, salbutamol 2–4 puffs (up to 10 via spacer), oxygen, reassure.'),
    R('warn', 'Tidak membaik, sianosis, atau tidak bisa bicara: panggil bantuan; epinefrin IM bila mengancam jiwa.', 'No improvement, cyanosis or unable to speak: call for help; IM epinephrine if life-threatening.'),
  ], src: [MED] },
  { id: 'em-last', cat: 'emer', kw: ['toksisitas', 'toxicity', 'overdosis', 'overdose', 'anestesi lokal', 'LAST'], t: B('Toksisitas anestesi lokal', 'Local anaesthetic toxicity'), rows: [
    R('info', 'Tanda awal: baal sekitar mulut, rasa logam, tinitus, bicara pelo, gelisah, tremor; lalu kejang, depresi SSP, aritmia.', 'Early signs: circumoral numbness, metallic taste, tinnitus, slurred speech, agitation, tremor; then seizures, CNS depression, arrhythmia.'),
    R('ok', 'Hentikan injeksi, posisikan aman, oksigen, monitor tanda vital; lindungi pasien saat kejang; panggil bantuan; BLS bila perlu (emulsi lipid 20% oleh tim gawat darurat).', 'Stop injecting, position safely, oxygen, monitor vitals; protect during seizures; call for help; BLS if needed (20% lipid emulsion by the emergency team).'),
    R('info', 'Pencegahan: hitung dosis maksimal dari berat badan, aspirasi, suntik perlahan.', 'Prevention: calculate the maximum from weight, aspirate, inject slowly.'),
  ], src: [MAL, MED] },
  { id: 'em-seizure', cat: 'emer', kw: ['kejang', 'seizure', 'epilepsi', 'konvulsi'], t: B('Kejang', 'Seizure'), rows: [
    R('ok', 'Hentikan tindakan, singkirkan alat, rebahkan kursi, lindungi kepala, catat waktu. Setelah berhenti: posisi pemulihan, cek jalan napas, oksigen.', 'Stop, remove instruments, recline the chair, protect the head, time it. Afterwards: recovery position, check airway, oxygen.'),
    R('no', 'Jangan memasukkan apa pun ke mulut atau menahan gerakan pasien.', 'Never put anything in the mouth or restrain movements.'),
    R('warn', 'Kejang > 5 menit atau berulang: panggil gawat darurat; midazolam bukal/IM oleh tenaga terlatih.', 'Seizure > 5 min or repeated: call emergency services; buccal/IM midazolam by trained staff.'),
  ], src: [MED] },

  /* ---------- Normal values ---------- */
  { id: 'vt-vital', cat: 'vital', kw: ['tanda vital', 'vital signs', 'nadi', 'pulse', 'napas', 'suhu', 'saturasi'], t: B('Tanda vital normal', 'Normal vital signs'), tbl: { head: [B('Parameter', 'Parameter'), B('Dewasa', 'Adult'), B('Anak 6–12 th', 'Child 6–12 y')], rows: [
    [B('Tekanan darah', 'Blood pressure'), B('< 120/80 mmHg', '< 120/80 mmHg'), B('Sesuai usia/persentil', 'By age/percentile')],
    [B('Nadi', 'Pulse'), B('60–100 ×/menit', '60–100 /min'), B('70–120 ×/menit', '70–120 /min')],
    [B('Napas', 'Respiration'), B('12–20 ×/menit', '12–20 /min'), B('18–30 ×/menit', '18–30 /min')],
    [B('Suhu', 'Temperature'), B('36,5–37,5 °C', '36.5–37.5 °C'), B('36,5–37,5 °C', '36.5–37.5 °C')],
    [B('SpO₂', 'SpO₂'), B('≥ 95%', '≥ 95%'), B('≥ 95%', '≥ 95%')],
  ] }, src: [MED] },
  { id: 'vt-bp', cat: 'vital', kw: ['tekanan darah', 'blood pressure', 'hipertensi', 'klasifikasi'], t: B('Klasifikasi tekanan darah & sikap dental', 'Blood pressure categories & dental approach'), tbl: { head: [B('Kategori', 'Category'), B('mmHg', 'mmHg'), B('Sikap', 'Approach')], rows: [
    [B('Normal', 'Normal'), B('< 120 / < 80', '< 120 / < 80'), B('Perawatan biasa', 'Routine care')],
    [B('Meningkat', 'Elevated'), B('120–129 / < 80', '120–129 / < 80'), B('Perawatan biasa, edukasi', 'Routine care, advise')],
    [B('Hipertensi derajat 1', 'Stage 1'), B('130–139 / 80–89', '130–139 / 80–89'), B('Perawatan biasa, sarankan kontrol', 'Routine care, suggest check-up')],
    [B('Hipertensi derajat 2', 'Stage 2'), B('≥ 140 / ≥ 90', '≥ 140 / ≥ 90'), B('Boleh dirawat, batasi epinefrin, rujuk', 'Treat, limit epinephrine, refer')],
    [B('Berat', 'Severe'), B('≥ 180 / ≥ 110', '≥ 180 / ≥ 110'), B('Tunda elektif, rujuk segera', 'Defer elective care, refer promptly')],
  ] }, src: ['Whelton PK et al. ACC/AHA hypertension guideline 2017', LF] },
  { id: 'vt-lab', cat: 'vital', kw: ['lab', 'laboratorium', 'trombosit', 'platelet', 'INR', 'Hb', 'hemoglobin', 'gula darah', 'HbA1c', 'leukosit'], t: B('Nilai laboratorium pra-bedah', 'Pre-surgical lab values'), tbl: { head: [B('Pemeriksaan', 'Test'), B('Nilai rujukan', 'Reference'), B('Catatan dental', 'Dental note')], rows: [
    [B('Hemoglobin', 'Haemoglobin'), B('L 13–17 · P 12–15 g/dL', 'M 13–17 · F 12–15 g/dL'), B('Anemia berat: konsultasi', 'Severe anaemia: consult')],
    [B('Leukosit', 'White cells'), B('4.000–11.000/µL', '4,000–11,000/µL'), B('Neutropenia: risiko infeksi', 'Neutropenia: infection risk')],
    [B('Trombosit', 'Platelets'), B('150.000–450.000/µL', '150,000–450,000/µL'), B('Ekstraksi sederhana umumnya aman ≥ 50.000/µL', 'Simple extraction usually safe ≥ 50,000/µL')],
    [B('INR', 'INR'), B('0,8–1,2 (target warfarin 2–3)', '0.8–1.2 (warfarin target 2–3)'), B('Ekstraksi sederhana bila ≤ 3,5', 'Simple extraction if ≤ 3.5')],
    [B('Gula darah puasa', 'Fasting glucose'), B('70–99 mg/dL', '70–99 mg/dL'), B('≥ 126 mg/dL: DM', '≥ 126 mg/dL: diabetes')],
    [B('Gula darah sewaktu', 'Random glucose'), B('< 200 mg/dL', '< 200 mg/dL'), B('≥ 200 mg/dL: tunda bedah elektif (protokol RS)', '≥ 200 mg/dL: defer elective surgery (hospital protocol)')],
    [B('HbA1c', 'HbA1c'), B('< 5,7%', '< 5.7%'), B('≥ 6,5% DM; < 7% terkontrol baik', '≥ 6.5% diabetes; < 7% well controlled')],
  ] }, src: [LF, 'ADA Standards of Care in Diabetes 2025'] },

  /* ---------- Growth ---------- */
  { id: 'gr-erupt', cat: 'growth', kw: ['erupsi', 'eruption', 'tumbuh gigi', 'gigi sulung', 'primary', 'permanen', 'kronologi'], t: B('Waktu erupsi gigi', 'Tooth eruption times'), tbl: { head: [B('Gigi', 'Tooth'), B('Sulung RA / RB (bulan)', 'Primary upper / lower (months)'), B('Permanen RA / RB (tahun)', 'Permanent upper / lower (years)')], rows: [
    [B('Insisivus sentral', 'Central incisor'), B('8–12 / 6–10', '8–12 / 6–10'), B('7–8 / 6–7', '7–8 / 6–7')],
    [B('Insisivus lateral', 'Lateral incisor'), B('9–13 / 10–16', '9–13 / 10–16'), B('8–9 / 7–8', '8–9 / 7–8')],
    [B('Kaninus', 'Canine'), B('16–22 / 17–23', '16–22 / 17–23'), B('11–12 / 9–10', '11–12 / 9–10')],
    [B('Premolar 1 / molar 1 sulung', 'First premolar / primary first molar'), B('13–19 / 14–18', '13–19 / 14–18'), B('10–11 / 10–12', '10–11 / 10–12')],
    [B('Premolar 2 / molar 2 sulung', 'Second premolar / primary second molar'), B('25–33 / 23–31', '25–33 / 23–31'), B('10–12 / 11–12', '10–12 / 11–12')],
    [B('Molar 1 permanen', 'First permanent molar'), B('-', '-'), B('6–7 / 6–7', '6–7 / 6–7')],
    [B('Molar 2 permanen', 'Second permanent molar'), B('-', '-'), B('12–13 / 11–13', '12–13 / 11–13')],
    [B('Molar 3', 'Third molar'), B('-', '-'), B('17–21 / 17–21', '17–21 / 17–21')],
  ] }, src: ['American Dental Association, Tooth eruption charts'] },
];
REF.push({ id: 'dx-icd', cat: 'dx', kw: ['ICD', 'ICD-10', 'kode diagnosis', 'diagnosis code', 'rekam medis'], t: B('Kode ICD-10 gigi yang sering dipakai', 'Common dental ICD-10 codes'), tbl: { head: [B('Kode', 'Code'), B('Diagnosis', 'Diagnosis')], rows: ICD.map(([c, n]) => [B(c, c), n]) }, src: ['WHO ICD-10 (2019), bab K00–K14'] });
