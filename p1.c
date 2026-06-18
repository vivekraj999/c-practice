#include<stdio.h>

void main(){
int a, ifprime;
printf("enter the a ");
scanf("%d",&a); 
for(int i=2; i<a; i++){
    if(a % i== 0)
        ifprime =0;
    }
    if(ifprime)
        printf("prime");
    else
        printf("not prime");

}