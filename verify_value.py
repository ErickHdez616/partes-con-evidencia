"""Cross-check all generated scenarios using exact fractions of a peso."""
from fractions import Fraction
from itertools import product
from pathlib import Path
from math import ceil
from subprocess import Popen,PIPE
from collections import Counter

def quantize(mx):
    # Display in cents. Opposite signs resolve ties in opposite directions.
    value=abs(mx)*100
    whole,rem=divmod(value.numerator,value.denominator)
    whole += (2*rem >= value.denominator)
    return whole if mx>=0 else -whole

def reference():
    cases=[(20,k) for k in range(21)]+[(39,k) for k in (0,2,3)]
    change=[(0,0),(5,0),(5,15),(5,60),(5,61),(60,600)]
    fees=[(0,0),(5000,0),(0,50),(200000,50000)]
    for i,((n,k),vol,wage,fraction,(init,monthly),(saved,review)) in enumerate(
            product(cases,(1,40,267,1334,5200,100000),(1,150,10000),(0,33,50,100),fees,change)):
        old=Fraction(k*saved,60*n)
        new=Fraction(review,3600)
        value=(old-new)*wage
        if value>=0:
            value*=Fraction(fraction,100)
        bill=init+3*monthly
        worth=3*vol*value
        delta=worth-bill
        threshold='-'
        if value>0:
            threshold=max(1,ceil(Fraction(bill,3)/value))
            if value*threshold*3<bill or (threshold>1 and value*(threshold-1)*3>=bill):
                raise ValueError('Incorrect bound')
            state='short' if worth<bill else 'above' if worth>bill else 'equal'
        else:
            state='no-gain'
        seconds=(old-new)*n*3600
        yield i,n,k,vol,wage,fraction,init,monthly,saved,review,seconds,quantize(worth),bill*100,quantize(delta),threshold,state

def main():
    counts=Counter()
    with Popen(['node','values.js'],cwd=Path(__file__).absolute().parent,stdout=PIPE,text=True,encoding='utf8') as proc:
        try:
            for row in reference():
                line=proc.stdout.readline().rstrip()
                if line!=','.join(map(str,row)):
                    raise ValueError((line,row))
                counts[row[-1]]+=1
            if proc.stdout.readline() or proc.wait():
                raise ValueError('Unexpected output or failed producer')
        except BaseException:
            proc.terminate()
            raise
    print(sum(counts.values()),'cases agreed')
    print(dict(counts))

if __name__=='__main__':
    main()
