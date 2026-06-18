# include<stdio.h>

void main(){
    int a,b,c;
    printf("enter the number :");
    scanf("%d",&a);
    for(int i=1;i<=10;i++){
    b=a*i;
    printf(" %d x %d = %d\n",a,i,b);
    }
}