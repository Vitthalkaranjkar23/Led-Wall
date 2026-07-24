const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 8

const validateSignup = ({ name, email, password }) => {
  const errors = []

  if (!name || !name.trim()) {
    errors.push('Name is required')
  }

  if (!email || !email.trim()) {
    errors.push('Email is required')
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.push('Invalid email format')
  }

  if (!password) {
    errors.push('Password is required')
  } else if (password.length < MIN_PASSWORD_LENGTH) {
    errors.push(`Password must be at least ${MIN_PASSWORD_LENGTH} characters long`)
  }

  return {
    isValid: errors.length === 0,
    errors
  }
}

const validateLogin = ({email, password}) => {
  const errors = []
  if(!email || !email.trim()){
    errors.push("Email is required")
  }

  if(!password){
    errors.push("Password required ")
  }

  return {
    isValid : errors.length === 0,
    errors
  }


}

module.exports = { validateSignup, validateLogin }
