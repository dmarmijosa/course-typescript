function add(
  firstNumber: number,
  secondNumber: number,
  showResult: boolean,
  phrase: string
): number | undefined {
  const result = firstNumber + secondNumber;
  if (showResult) {
    console.log(phrase + result);
    return undefined;
  }
  return result;
}

const firstNumber: number = 5;
const secondNumber = 2.8;
const printResult = true;
const resultPhrase = 'Result is: ';

add(firstNumber, secondNumber, printResult, resultPhrase);
