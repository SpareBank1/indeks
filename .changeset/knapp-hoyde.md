---
'@sb1/indeks-css': patch
---

Button, Chip, TextField og Select har nå høydene fra design-spec ved standard tetthet. Linjeboksen er 22 px i alle.

|                                  | Før                                 | Nå            |
| -------------------------------- | ----------------------------------- | ------------- |
| Button sm, md, lg                | 32, 42, 53 px                       | 32, 40, 48 px |
| Button med bare ikon, sm, md, lg | 30, 38, 46 px                       | 32, 40, 48 px |
| Chip sm, md                      | 32, 42 px                           | 32, 40 px     |
| TextField og Select              | 45,2 px i `.ix-body`, 50 px utenfor | 48 px         |

TextField og Select arvet før linjehøyden fra siden de sto på. Nå har de sin egen, og det gjelder også Combobox, DateField og PhoneNumberField. Select har ikke lenger `min-height: 44px`, så i compact er den 40 px, som TextField.
