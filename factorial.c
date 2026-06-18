// Online C compiler to run C program online
#include <stdio.h>

void main() {
    int a,b;
    b=1;
    printf("enter the number :");
    scanf("%d",&a);
    for(int i=a;i>=1;i--)
    b=b*i;
    printf("factorial of %d : %d",a,b);
}