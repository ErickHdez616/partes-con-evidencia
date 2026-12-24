"""Independent, deterministic cases for local command-line comparison."""
from decimal import Decimal
from itertools import product
import json


def emit(case):
    print(json.dumps(case, ensure_ascii=True))


def money():
    # These amounts are a separate short price card for the comparison.
    versions = {'2026-10-31':None,'2026-11-01':Decimal('299.65'),
                '2026-11-30':Decimal('299.65'),'2026-12-01':Decimal('304.25'),
                '2026-12-31':Decimal('304.25'),'2027-01-01':None}
    for a,b,available,day in product(range(1,12),range(1,10),range(21),versions):
        rate=versions[day]
        amount=int(100*rate*(a+b)) if (a+b)<=available and rate is not None else None
        emit(['stock',a,b,available,day,amount])


def length():
    for unit,factor in [('mm',1),('cm',10),('m',1000)]:
        for number in range(1,401):
            for places in range(5):
                n=Decimal(number).scaleb(-places)
                converted=n*factor
                value=int(converted) if converted==int(converted) and converted<=100000 else None
                text=format(n,'f')
                emit(['unit',text+' '+unit,value])
                if '.' in text:
                    emit(['unit',text.replace('.',',')+' '+unit,value])


if __name__=='__main__':
    money()
    length()
