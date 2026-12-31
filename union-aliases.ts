type Combinable = number | string;
type ConversionDescriptor = 'as-number' | 'as-text';

function combine(
  firstInput: Combinable,
  secondInput: Combinable,
  resultConversion: ConversionDescriptor
): Combinable {
  if (resultConversion === 'as-number') {
    const firstNumber = Number(firstInput);
    const secondNumber = Number(secondInput);
    const hasBlankInput = [firstInput, secondInput].some(
      input => typeof input === 'string' && input.trim() === ''
    );
    const result = firstNumber + secondNumber;
    if (hasBlankInput || !Number.isFinite(result)) {
      throw new RangeError('Both inputs must be valid finite numbers.');
    }
    return result;
  }
  return firstInput.toString() + secondInput.toString();
}

const combinedAges = combine(30, 26, 'as-number');
console.log(combinedAges);

const combinedStringAges = combine('30', '26', 'as-number');
console.log(combinedStringAges);

const combinedNames = combine('Max', 'Anna', 'as-text');
console.log(combinedNames);
