/** Short, well-established diabetes facts shown on the loading screen and under AI skeletons. */
export const FACTS: string[] = [
  'Diabetes happens when the body cannot make enough insulin, or cannot use it well, so sugar builds up in the blood.',
  'Type 2 diabetes is the most common type. Healthy eating and regular activity can often delay it or keep it in check.',
  'Your HbA1c shows your average blood sugar over the last 2 to 3 months.',
  'A short walk after a meal can help bring blood sugar down.',
  'Muscles use sugar for energy, so regular activity helps insulin work better.',
  'Many people with type 2 diabetes have no symptoms at first. Regular testing is how it gets found.',
  'Time in range usually means staying between 70 and 180 mg/dL (3.9 to 10 mmol/L). Your doctor may set a different target for you.',
  'Low blood sugar (below 70 mg/dL) can cause shaking, sweating and confusion. Treat it quickly, as your doctor has advised.',
  'High blood sugar over many years can damage nerves in the feet. Look at your feet every day.',
  'A yearly dilated eye exam can find diabetes changes before you notice any change in your sight.',
  'Diabetes is a leading cause of kidney disease. A yearly urine ACR test catches problems early.',
  'Foods rich in fibre, like dal, vegetables and whole grains, slow how fast sugar enters your blood.',
  'Water is the best drink for blood sugar. Sugary drinks raise it quickly.',
  'Poor sleep can raise blood sugar and make insulin work less well.',
  'Stress can raise blood sugar, so rest and relaxing count as part of diabetes care.',
  'Diabetes raises heart risk, so blood pressure and cholesterol checks matter too.',
  'Taking medicines at the same times each day helps keep your sugar steadier.',
  'Smoking adds to heart and circulation risks in people with diabetes. Quitting helps.',
];

export const randomFact = (not?: string): string => {
  const pool = FACTS.filter((f) => f !== not);
  return pool[Math.floor(Math.random() * pool.length)];
};
