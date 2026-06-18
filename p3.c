#include<stdio.h>
//print the sum of first n naturnal number

void main(){
    int i,n,num;
    i=1;
    num=0;
    printf("enter the no.");
    scanf("%d",&n);
    while(i<=n){
        num = num+i;
        
        i++;
    }
printf("%d",num);
}