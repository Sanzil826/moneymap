function Validation(values) {
  let errors = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/;

  // for First Name validation
  if (!values.f_name) {
    errors.f_name = "First Name is required";
  }

  // for Last Name validation
  if (!values.l_name) {
    errors.l_name = "Last Name is required";
  }

  // for Email validation
  if (!values.email) {
    errors.email = "Email is required";
  } else if (!emailRegex.test(values.email)) {
    errors.email = "Invalid email format";
  }

  // for Password validation
  if (!values.password) {
    errors.password = "Password is required";
  } else if (!passwordRegex.test(values.password)) {
    errors.password = "Must be 8+ chars, include a letter & number";
  }

  // for Confirm Password validation
  if (!values.confirm_password) {
    errors.confirm_password = "Confirm Password is required";
  } else if (values.confirm_password !== values.password) {
    errors.confirm_password = "Passwords do not match";
  }
  return errors;
}
export default Validation;
