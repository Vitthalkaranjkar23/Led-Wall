const validateDeposit = ({ amount }) => {
  const errors = []

  if (amount === undefined || amount === null || amount === '') {
    errors.push('Amount is required')
  } else if (typeof amount !== 'number' || Number.isNaN(amount)) {
    errors.push('Amount must be a valid number')
  } else if (amount <= 0) {
    errors.push('Amount must be greater than 0')
  }

  return {
    isValid: errors.length === 0,
    errors
  }
}

module.exports = { validateDeposit }