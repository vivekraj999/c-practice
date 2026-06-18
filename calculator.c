# include<stdio.h>

int main(){
    int a , b;
    char operator;
    printf("enter operator");
scanf("%c", &operator);

  printf("enter a");
  scanf("%d", &a);
  
  printf("enter b");
  scanf("%d", &b);

  switch (operator)
  {
  case '+':
  printf("%d", a + b);
    break;
  
    case '-':
  printf("%d", a - b);
    break;

    case '*':
  printf("%d", a * b);
    break;

    case '/':
  printf("%d", a / b);
    break;

  default:
  printf("invalid operator");
    break;
  }
  return 0;
  
}