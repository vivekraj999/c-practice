#include <stdio.h>

int main()
{
    int rem, n, rev = 0;
    
    printf("Enter the value of size :");
    scanf("%d", &n);
    int a[n];
    for (int i = 0; i < n; i++)
    {
        printf("enter the value of array : ");
        scanf("%d", &a[i]);
    }
    rem = a[0];
    for (int i = 0; i < n-1; i++)
    {
        rev=a[i+1];
        a[i + 1] = a[i];
        a[i]=rev;
        if (rem == a[n - 1])
        {
            break;
        }
    }
    for (int j = 0; j < n; j++)
    {
        printf("%d \n", a[j]);
    }
}