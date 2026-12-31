# خريطة الفصل الأول • Chapter 1

The evidence below uses the 2025 tenth edition identified in [FACTS](FACTS.md). Page ranges refer to the PDF. These are original learning goals. The proposed data files are pending. No exercise is certified for classroom grading.

Use one switch per input, one digital output indicator and the named gate. The physical work also uses a supply, board, switches, resistor and LED under teacher supervision. Part numbers below identify the book's equipment, without asserting pin assignments or electrical parameters.

| ID | PDF pages | Student goal | Gate and board reference | Outputs | Planned data under data/labs |
| --- | --- | --- | --- | --- | --- |
| 1-1 | 15–16 | غيّر حالة مفتاح واحد ولاحظ متى تنعكس الإشارة. | NOT · 7404 | 10 | T1-1.json |
| 1-2 | 17–19 | جرّب المفتاحين وابحث عن الحالة الوحيدة التي تشغّل المؤشر. | AND · 7408 | 0001 | T1-2.json |
| 1-3 | 21–23 | اختبر أثر تشغيل مفتاح واحد ثم تشغيل المفتاحين معًا. | OR · 7432 | 0111 | T1-3.json |
| 1-4 | 25–27 | قارن الخرج عند تساوي المدخلين واختلافهما. | XOR · 7486 | 0110 | T1-4.json |
| 1-5 | 28–30 | حدّد كيف يتغير خرج بوابة أو بعد نفيه. | NOR · 7402 | 1000 | T1-5.json |
| 1-6 | 32–35 | ابحث عن الحالة التي تطفئ المؤشر بعد نفي خرج بوابة و. | NAND · 7400 | 1110 | T1-6.json |
| 1-7 | 37–40 | ابنِ كاشف تساوٍ وقارن نتيجته بنفي خرج أو الحصرية. | XNOR · 7486 plus 7404 | 1001 | T1-7.json |
| Q1 | 41–42 | تتبّع الإشارات، واستنتج المعادلة من الرموز، ثم اختبر الدائرة. | Seven gate families and compound networks | Per question, pending | ../questions/Q1.json |

Read the output digits left to right, in input order 0, 1 for NOT and 00, 01, 10, 11 otherwise. These digits are independent test answers. Never drive the displayed results from them.

## Verification and limits

- AND requires both switches high. OR accepts either. XOR accepts exactly one. Inverting each gives NAND, NOR and XNOR respectively.
- On pp. 37–40 distinguish a single digital symbol from the two-stage board design. The tests exercise both the inverted XOR and an equality circuit built from two matching cases. Plain XOR must fail the equality requirement.
- Keep the discussion extensions separate from the basic truth checks. Examples include three-input combinations (pp. 19, 23, 30), tied NAND inputs (p. 35) and alternate equality circuits (p. 40).
- A passing row alone does not prove that the student used the required parts, connected every required pin, or built the board. Those checks must be separate.

## استمارة قائمة الفحص • PDF p. 14

Each exercise allows three hours. Include the examiner's organization, student's name, second stage, specialization, exercise, row notes, standard and earned marks, total, examiner's name, signature and date. Keep the student name local.

| Row | Weight | Evidence and responsibility |
| --- | ---: | --- |
| 1 | 5% | Teacher records readiness for workshop work. |
| 2 | 15% | Fill the computer verification result only after checking the current wiring, required parts and every input row. A circuit edit clears that result. |
| 3 | 15% | Teacher observes the physical board. |
| 4 | 10% | Teacher assesses procedure, safety and physical operation. |
| 5 | 5% | Show measured elapsed time to verified completion and whether it met the limit. Leave the discussion and mark to the teacher. |

The weights sum to 50%. Do not normalize to 100%, treat unassessed work as zero, or issue marks based on a timer alone. These are requirements for the upcoming form.
