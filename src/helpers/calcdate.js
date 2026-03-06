 export function calculateAge(birthDateString) {
  const today = new Date();
  const birthDate = new Date(birthDateString);

  if (isNaN(birthDate)) return null; // invalid date

  let age = today.getFullYear() - birthDate.getFullYear();

  const monthDiff = today.getMonth() - birthDate.getMonth();
  const dayDiff = today.getDate() - birthDate.getDate();

  // If birthday hasn't occurred yet this year
  if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
    age--;
  }

  return age;
}
