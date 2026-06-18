#include <stdio.h>

int main() {
    int num, i, isPrime = 1;  // isPrime is a flag variable

    // Ask user to input a number
    printf("Enter a number: ");
    scanf("%d", &num);

    // Handle special cases
    if (num <= 1) {
        printf("%d is not a prime number.\n", num);
        return 0;
    }

    // Check if the number has any divisors other than 1 and itself
    for (i = 2; i <= num / 2; i++) {
        if (num % i == 0) {
            isPrime = 0; // number is divisible by i, so it's not prime
            break;
        }
    }

    // Print result
    if (isPrime)
        printf("%d is a prime number.\n", num);
    else
        printf("%d is not a prime number.\n", num);

    return 0;
}

