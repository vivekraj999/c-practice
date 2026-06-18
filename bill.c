


void main() {
  int a,rate;
  printf("enter the value of unit : ");
  scanf("%d",&a);
  if(a<=50){
  rate=a*5;
  printf("rate %d",rate);
  }
  else if(50<a && a<=100){
  rate=a*6;
  printf("rate %d",rate);
}
 else{
     rate=a*10;
     printf("rate %d",rate);
 }   
}