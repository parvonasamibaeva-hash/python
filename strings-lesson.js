/* Занятие 11. Строки — цикл 1.
   Использует существующие CodeMirror, Skulpt, терминал, автопроверку и сохранение сайта. */
(function () {
  'use strict';

  const LESSON_ID = 11;
  const EXPERIMENT_KEY = '11-exp1';
  const EXPERIMENT_CODE =
    "s = 'Python'\n" +
    "print('Длина:', len(s))\n" +
    "print('Первый символ:', s[0])\n" +
    "print('Последний символ:', s[-1])\n" +
    "print('Склеивание:', s + '!')\n" +
    "print('Повторение:', s * 2)\n" +
    "print('Есть ли th?', 'th' in s)\n";

  const lesson11Tasks = [
    {
      id: 1, title: 'Задача 1. Запятая', level: 'base', stars: '',
      short: 'Используя индексатор, выведи символ запятой из заданной строки.',
      problem: 'Используя индексатор, дополни приведённый код так, чтобы он вывел символ запятой.\n\ns = "In 2010, someone paid 10k Bitcoin for two pizzas."',
      examples: 'Ожидаемый результат: ,',
      starter: 's = "In 2010, someone paid 10k Bitcoin for two pizzas."\n',
      hint: 'Индексация начинается с нуля. Посчитай, сколько символов находится перед запятой.',
      theory: 'Один символ строки можно получить по индексу: s[индекс].',
      tests: [{ input: [], expected: ',' }]
    },
    {
      id: 2, title: 'Задача 2. Символ w', level: 'base', stars: '',
      short: 'Используя индексатор, выведи символ w из заданной строки.',
      problem: 'Используя индексатор, дополни приведённый код так, чтобы он вывел символ w.\n\ns = "In 2010, someone paid 10k Bitcoin for two pizzas."',
      examples: 'Ожидаемый результат: w',
      starter: 's = "In 2010, someone paid 10k Bitcoin for two pizzas."\n',
      hint: 'Символ w находится в слове two. Найди его индекс от начала всей строки.',
      theory: 'Для получения одного символа используй квадратные скобки и индекс.',
      tests: [{ input: [], expected: 'w' }]
    },
    {
      id: 3, title: 'Задача 3. В столбик 1', level: 'base', stars: '',
      short: 'Выведи символы строки с чётными индексами, каждый на отдельной строке.',
      problem: 'На вход программе подаётся одна строка. Выведи элементы строки с чётными индексами (0, 2, 4, ...). Каждый символ должен находиться на отдельной строке.\n\nФормат входных данных: одна строка.',
      examples: 'Для abcdef результат: a, c, e — каждый символ на отдельной строке.',
      starter: 's = input()\n',
      hint: 'Начни с индекса 0 и увеличивай индекс на 2.',
      theory: 'Индексы строки начинаются с нуля. Чётные индексы: 0, 2, 4 и так далее.',
      tests: [
        { input: ['abcdef'], expected: 'a\nc\ne' },
        { input: ['1234567'], expected: '1\n3\n5\n7' },
        { input: ['abcd1234abcd1234'], expected: 'a\nc\n1\n3\na\nc\n1\n3' }
      ]
    },
    {
      id: 4, title: 'Задача 4. В столбик 2', level: 'base', stars: '',
      short: 'Выведи все символы строки в обратном порядке, каждый на отдельной строке.',
      problem: 'На вход программе подаётся одна строка. Выведи в столбик элементы строки в обратном порядке.\n\nФормат входных данных: одна строка.',
      examples: 'Для abc результат: c, b, a — каждый символ на отдельной строке.',
      starter: 's = input()\n',
      hint: 'Начни с последнего символа и двигайся к первому.',
      theory: 'Отрицательные индексы позволяют обращаться к строке с конца. Последний символ имеет индекс -1.',
      tests: [
        { input: ['abc'], expected: 'c\nb\na' },
        { input: ['abcd1234abcd1234'], expected: '4\n3\n2\n1\nd\nc\nb\na\n4\n3\n2\n1\nd\nc\nb\na' },
        { input: ['0123456789'], expected: '9\n8\n7\n6\n5\n4\n3\n2\n1\n0' }
      ]
    },
    {
      id: 5, title: 'Задача 5. ФИО', level: 'base', stars: '',
      short: 'По трём введённым строкам выведи инициалы человека.',
      problem: 'На вход программе подаются три строки: имя, фамилия и отчество (именно в таком порядке). Напиши программу, которая выводит инициалы человека.\n\nФормат входных данных: три строки, каждая на отдельной строке.\n\nПо тестовым данным инициалы выводятся в порядке «фамилия → имя → отчество», без пробелов.',
      examples: 'Тимур, Гуев, Асхарбекович → ГТА',
      starter: 'name = input()\nsurname = input()\npatronymic = input()\n',
      hint: 'Для получения первой буквы строки используй индекс [0]. Обрати внимание на порядок инициалов в тесте.',
      theory: 'Первый символ строки можно получить с помощью индекса [0].',
      tests: [
        { input: ['Тимур', 'Гуев', 'Асхарбекович'], expected: 'ГТА' },
        { input: ['Светлана', 'Гергиева', 'Георгиевна'], expected: 'ГСГ' },
        { input: ['Лариса', 'Гуева', 'Асхарбековна'], expected: 'ГЛА' },
        { input: ['Dfjdgdk', 'Rdsfjsdjkf', 'Odsjkfhsdk'], expected: 'RDO' }
      ]
    },
    {
      id: 6, title: 'Задача 6. Цифра 1', level: 'base', stars: '',
      short: 'Найди сумму цифр строки, состоящей из цифр.',
      problem: 'На вход программе подаётся одна строка, состоящая из цифр. Напиши программу, которая считает сумму цифр данной строки.\n\nФормат входных данных: одна строка из цифр.\nФормат выходных данных: сумма цифр строки.',
      examples: '2514 → 12',
      starter: 's = input()\n',
      hint: 'Каждый символ строки можно превратить в целое число с помощью int().',
      theory: 'Строка состоит из отдельных символов. По ней можно пройти циклом и преобразовать каждый символ в число.',
      tests: [
        { input: ['2514'], expected: '12' },
        { input: ['12'], expected: '3' },
        { input: ['12345'], expected: '15' },
        { input: ['7777777777'], expected: '70' }
      ]
    },
    {
      id: 7, title: 'Задача 7. Цифра 2', level: 'base', stars: '',
      short: 'Определи, содержит ли строка хотя бы одну цифру.',
      problem: 'На вход программе подаётся одна строка. Выведи сообщение «Цифра», если строка содержит цифру. В противном случае выведи сообщение «Цифр нет».',
      examples: 'Hi Python → Цифр нет\nHi 17 Python → Цифра',
      starter: 's = input()\n',
      hint: 'Проверь каждый символ строки. Для символа есть метод isdigit().',
      theory: 'Метод isdigit() проверяет, является ли символ цифрой.',
      tests: [
        { input: ['Hi Python'], expected: 'Цифр нет' },
        { input: ['Hi 17 Python'], expected: 'Цифра' },
        { input: ['hjhkj9'], expected: 'Цифра' },
        { input: ['5jlkjkhj'], expected: 'Цифра' },
        { input: ['hdhkjshjs7jksdfhljksd'], expected: 'Цифра' }
      ]
    },
    {
      id: 8, title: 'Задача 8. Сколько раз?', level: 'medium', stars: '⭐⭐',
      short: 'Посчитай, сколько раз в строке встречаются символы + и *.',
      problem: 'На вход программе подаётся одна строка. Определи, сколько раз в ней встречаются символы + и *, и выведи две строки:\n\nСимвол + встречается <n> раз\nСимвол * встречается <m> раз\n\nгде n и m — количество вхождений символов + и * соответственно.',
      examples: '+*hello_world*+ → Символ + встречается 2 раз; Символ * встречается 2 раз',
      starter: 's = input()\n',
      hint: 'У строк есть метод count(), который считает количество вхождений символа или подстроки.',
      theory: 'Метод count("+") считает плюсы, а count("*") — звёздочки.',
      tests: [
        { input: ['+*hello_world*+'], expected: 'Символ + встречается 2 раз\nСимвол * встречается 2 раз' },
        { input: ['a+++b**'], expected: 'Символ + встречается 3 раз\nСимвол * встречается 2 раз' },
        { input: ['без специальных символов'], expected: 'Символ + встречается 0 раз\nСимвол * встречается 0 раз' }
      ]
    },
    {
      id: 9, title: 'Задача 9. Гласные и согласные', level: 'medium', stars: '⭐⭐',
      short: 'Посчитай гласные и согласные русские буквы в строке.',
      problem: 'На вход программе подаётся одна строка с буквами русского языка. Определи количество гласных и согласных букв и выведи:\n\nКоличество гласных букв равно <кол-во гласных букв>\nКоличество согласных букв равно <кол-во согласных букв>\n\nВ русском языке гласные: ауоыиэяюе. Согласные: бвгджзйклмнпрстфхцчшщ. Игнорируй все небуквенные символы, а также букву ё.',
      examples: 'Вдохновение – это умение приводить себя в рабочее состояние! → 25 гласных и 24 согласные.',
      starter: 's = input()\n',
      hint: 'Создай две строки с гласными и согласными буквами. Проверяй символы входной строки.',
      theory: 'Метод lower() позволяет не разделять заглавные и строчные буквы. Небуквенные символы и ё учитывать не нужно.',
      tests: [
        { input: ['Вдохновение – это умение приводить себя в рабочее состояние!'], expected: 'Количество гласных букв равно 25\nКоличество согласных букв равно 24' },
        { input: ['Глупая критика не так заметна, как глупая похвала.'], expected: 'Количество гласных букв равно 18\nКоличество согласных букв равно 23' },
        { input: ['повтореННое острое слово Становится Глупостью.'], expected: 'Количество гласных букв равно 17\nКоличество согласных букв равно 23' },
        { input: ['Болтовня ничего не стоит. Покажите мне код.'], expected: 'Количество гласных букв равно 15\nКоличество согласных букв равно 20' },
        { input: ['Математику уже затем учить надо, что она ум в порядок приводит'], expected: 'Количество гласных букв равно 23\nКоличество согласных букв равно 27' },
        { input: ['Земля – колыбель человечества, но нельзя вечно жить в колыбели...'], expected: 'Количество гласных букв равно 20\nКоличество согласных букв равно 28' }
      ]
    },
    {
      id: 10, title: 'Задача 10. Первые 12 символов', level: 'medium', stars: '⭐⭐',
      short: 'Используя срез, выведи первые 12 символов строки s.',
      problem: 'Используя срезы, дополни приведённый код так, чтобы он вывел первые 12 символов строки s.\n\ns = "In 2010, someone paid 10k Bitcoin for two pizzas."',
      examples: 'In 2010, som',
      starter: 's = "In 2010, someone paid 10k Bitcoin for two pizzas."\n',
      hint: 'Срез до индекса 12 не включает символ с индексом 12.',
      theory: 'Срез s[:12] возвращает символы от начала строки до индекса 12, не включая его.',
      tests: [{ input: [], expected: 'In 2010, som' }]
    },
    {
      id: 11, title: 'Задача 11. Последние 9 символов', level: 'medium', stars: '⭐⭐',
      short: 'Используя срез, выведи последние 9 символов строки s.',
      problem: 'Используя срезы, дополни приведённый код так, чтобы он вывел последние 9 символов строки s.\n\ns = "In 2010, someone paid 10k Bitcoin for two pizzas."',
      examples: 'o pizzas.',
      starter: 's = "In 2010, someone paid 10k Bitcoin for two pizzas."\n',
      hint: 'Для среза с конца строки можно использовать отрицательный индекс.',
      theory: 'Срез s[-9:] возвращает последние девять символов строки.',
      tests: [{ input: [], expected: 'o pizzas.' }]
    },
    {
      id: 12, title: 'Задача 12. Каждый 7-й символ', level: 'medium', stars: '⭐⭐',
      short: 'Выведи каждый седьмой символ строки, начиная с индекса 0.',
      problem: 'Используя срезы, дополни код так, чтобы он вывел каждый 7-й символ строки s, начиная с 0-го индекса.\n\ns = "In 2010, someone paid 10k Bitcoin for two pizzas."',
      examples: 'I,n top',
      starter: 's = "In 2010, someone paid 10k Bitcoin for two pizzas."\n',
      hint: 'В срезе можно указать шаг после второго двоеточия.',
      theory: 'В срезе s[начало:конец:шаг] третий параметр задаёт шаг между выбираемыми символами.',
      tests: [{ input: [], expected: 'I,n top' }]
    },
    {
      id: 13, title: 'Задача 13. Строка в обратном порядке', level: 'medium', stars: '⭐⭐',
      short: 'Используя срез, выведи строку s в обратном порядке.',
      problem: 'Используя срезы, дополни код так, чтобы он вывел строку s в обратном порядке.\n\ns = "In 2010, someone paid 10k Bitcoin for two pizzas."',
      examples: '.sazzip owt rof nioctiB k01 diap enoemos ,0102 nI',
      starter: 's = "In 2010, someone paid 10k Bitcoin for two pizzas."\n',
      hint: 'Отрицательный шаг позволяет проходить по строке с конца к началу.',
      theory: 'Срез s[::-1] возвращает строку в обратном порядке.',
      tests: [{ input: [], expected: '.sazzip owt rof nioctiB k01 diap enoemos ,0102 nI' }]
    },
    {
      id: 14, title: 'Задача 14. Делаем срезы 1', level: 'medium', stars: '⭐⭐',
      short: 'Выполни семь операций со строкой и выведи каждый результат с новой строки.',
      problem: 'На вход программе подаётся одна строка длиной больше 3 символов. Выведи:\n1. общее количество символов в строке;\n2. исходную строку, повторённую 3 раза;\n3. первый символ строки;\n4. первые три символа строки;\n5. последние три символа строки;\n6. строку в обратном порядке;\n7. строку с удалённым первым и последним символами.\n\nКаждое значение выводится на отдельной строке.',
      examples: 'Для abcdef:\n6\nabcdefabcdefabcdef\na\nabc\ndef\nfedcba\nbcde',
      starter: 's = input()\n',
      hint: 'Используй len(), повторение строки оператором * и несколько срезов.',
      theory: 'Срезы позволяют получить начало, конец, часть или обратную строку. Оператор * повторяет строку.',
      tests: [
        { input: ['abcdef'], expected: '6\nabcdefabcdefabcdef\na\nabc\ndef\nfedcba\nbcde' },
        { input: ['abcdefghijklmnopqrstuvwxyz'], expected: '26\nabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyz\na\nabc\nxyz\nzyxwvutsrqponmlkjihgfedcba\nbcdefghijklmnopqrstuvwxy' },
        { input: ['There is no such thing as an accident.'], expected: '38\nThere is no such thing as an accident.There is no such thing as an accident.There is no such thing as an accident.\nT\nThe\nnt.\n.tnedicca na sa gniht hcus on si erehT\nhere is no such thing as an accident' }
      ]
    },
    {
      id: 15, title: 'Задача 15. Делаем срезы 2', level: 'medium', stars: '⭐⭐',
      short: 'Выполни восемь операций со строкой, включая срезы с шагом.',
      problem: 'На вход программе подаётся одна строка длиной больше 5 символов. Выведи:\n1. третий символ строки;\n2. предпоследний символ;\n3. первые пять символов;\n4. всю строку, кроме последних двух символов;\n5. все символы с чётными индексами;\n6. все символы с нечётными индексами;\n7. все символы в обратном порядке;\n8. все символы строки через один в обратном порядке, начиная с последнего.\n\nКаждое значение выводится на отдельной строке.',
      examples: 'Для abcdef:\nc\ne\nabcde\nabcd\nace\nbdf\nfedcba\nfdb',
      starter: 's = input()\n',
      hint: 'Сравни срезы s[::2], s[1::2], s[::-1] и s[::-2].',
      theory: 'В срезе можно задавать шаг. Отрицательный шаг начинает движение с конца строки.',
      tests: [
        { input: ['abcdef'], expected: 'c\ne\nabcde\nabcd\nace\nbdf\nfedcba\nfdb' },
        { input: ['abcdefghijklmnopqrstuvwxyz'], expected: 'c\ny\nabcde\nabcdefghijklmnopqrstuvwx\nacegikmoqsuwy\nbdfhjlnprtvxz\nzyxwvutsrqponmlkjihgfedcba\nzxvtrpnljhfdb' }
      ]
    },
    {
      id: 16, title: 'Задача 16. Хороший оттенок', level: 'hard', stars: '⭐⭐⭐',
      short: 'Проверь, содержит ли текст подстроку «хорош» в любом регистре.',
      problem: 'На вход программе подаётся строка текста. Текст имеет хороший оттенок, если содержит подстроку «хорош» во всевозможных регистрах. Выведи YES, если содержит, иначе NO.',
      examples: 'я очень хороший текст =) → YES\nЦвет настроения синий → NO',
      starter: 's = input()\n',
      hint: 'Приведи всю строку к одному регистру и проверь вхождение подстроки.',
      theory: 'Метод lower() переводит буквы строки в нижний регистр. Оператор in проверяет наличие подстроки.',
      tests: [
        { input: ['я очень хороший текст =)'], expected: 'YES' },
        { input: ['ХОРОШИЙ день'], expected: 'YES' },
        { input: ['Цвет настроения синий'], expected: 'NO' },
        { input: ['всё хоРоШо'], expected: 'YES' },
        { input: ['обычный текст без нужного слова'], expected: 'NO' }
      ]
    },
    {
      id: 17, title: 'Задача 17. Нижний регистр', level: 'hard', stars: '⭐⭐⭐',
      short: 'Посчитай количество буквенных символов в нижнем регистре.',
      problem: 'На вход программе подаётся строка. Подсчитай количество буквенных символов в нижнем регистре и выведи это количество.',
      examples: 'abcABCD12345 → 3',
      starter: 's = input()\n',
      hint: 'Проверь каждый символ методом islower(). Цифры и знаки пунктуации не считаются буквами нижнего регистра.',
      theory: 'Метод islower() возвращает True для строчной буквы.',
      tests: [
        { input: ['abcABCD12345'], expected: '3' },
        { input: ['gggggggg1212321ABCDECE'], expected: '8' },
        { input: ['2376423745dhhdhPPPP'], expected: '5' },
        { input: ['1v2b3n4m5k6h7GDFGDFd'], expected: '7' },
        { input: ['a7+Fb-%fdD$'], expected: '4' }
      ]
    },
    {
      id: 18, title: 'Задача 18. Количество слов', level: 'hard', stars: '⭐⭐⭐',
      short: 'Посчитай количество слов в строке, разделённых одним пробелом.',
      problem: 'На вход программе подаётся строка текста, состоящая из слов, разделённых ровно одним пробелом. Подсчитай количество слов. Строка не содержит пробелов в начале и конце.',
      examples: 'Hello world → 2\nPython → 1',
      starter: 's = input()\n',
      hint: 'Если между словами ровно один пробел, можно разделить строку методом split() и посчитать элементы.',
      theory: 'Метод split() разбивает строку на список слов.',
      tests: [
        { input: ['Hello world'], expected: '2' },
        { input: ['Python'], expected: '1' },
        { input: ['In 2010, someone paid 10k Bitcoin for two pizzas.'], expected: '9' },
        { input: ['nbsjb ofqsjnfspwb'], expected: '2' },
        { input: ['In the hole in the ground there lived a hobbit'], expected: '10' },
        { input: ['One two three four five'], expected: '5' }
      ]
    },
    {
      id: 19, title: 'Задача 19. Минутка генетики', level: 'hard', stars: '⭐⭐⭐',
      short: 'Посчитай количество аденина, гуанина, цитозина и тимина в генетическом коде.',
      problem: 'На вход программе подаётся строка генетического кода из букв А (аденин), Г (гуанин), Ц (цитозин) и Т (тимин). Буквы могут быть заглавными и строчными. Выведи количество каждого нуклеотида в формате:\nАденин: <количество>\nГуанин: <количество>\nЦитозин: <количество>\nТимин: <количество>',
      examples: 'АаГгЦцТт → по 2 каждого нуклеотида.',
      starter: 's = input()\n',
      hint: 'Приведи строку к одному регистру и посчитай количество каждой буквы.',
      theory: 'Метод count() считает количество вхождений символа в строку.',
      tests: [
        { input: ['АааГГЦЦцТТттт'], expected: 'Аденин: 3\nГуанин: 2\nЦитозин: 3\nТимин: 5' },
        { input: ['аАгГцЦтТ'], expected: 'Аденин: 2\nГуанин: 2\nЦитозин: 2\nТимин: 2' },
        { input: ['цц'], expected: 'Аденин: 0\nГуанин: 0\nЦитозин: 2\nТимин: 0' },
        { input: ['агтц'], expected: 'Аденин: 1\nГуанин: 1\nЦитозин: 1\nТимин: 1' }
      ]
    },
    {
      id: 20, title: 'Задача 20. Очень странные дела', level: 'hard', stars: '⭐⭐⭐',
      short: 'Определи, в скольких сообщениях последовательность 11 встречается минимум три раза.',
      problem: 'Джим Хоппер получает n сообщений. В сообщениях Оди содержится число 11, причём минимум 3 раза. Помоги определить количество сообщений от Оди.\n\nВ первой строке вводится число n — количество сообщений. В следующих n строках вводятся сами сообщения.\n\nВхождения числа 11 должны быть непересекающимися: после найденного вхождения следующее начинается строго после его окончания.',
      examples: 'Сообщение 111 содержит одно непересекающееся вхождение 11, а 1111 — два.',
      starter: 'n = int(input())\n',
      hint: 'Метод count("11") считает непересекающиеся вхождения. Проверь, не меньше ли их трёх.',
      theory: 'Метод count() ищет непересекающиеся вхождения подстроки.',
      tests: [
        { input: ['3', '11a11b11', '1111', 'abc'], expected: '1' },
        { input: ['4', '11 11 11', '1111', 'a11b11c11', '11x11'], expected: '2' },
        { input: ['1', '11'], expected: '0' }
      ]
    },
    {
      id: 21, title: 'Задача 21. Количество цифр', level: 'hard', stars: '⭐⭐⭐',
      short: 'Посчитай количество цифр в строке текста.',
      problem: 'На вход программе подаётся строка текста. Подсчитай количество цифр в данной строке.',
      examples: 'nezabud dl-6 → 1',
      starter: 's = input()\n',
      hint: 'Проверь каждый символ методом isdigit().',
      theory: 'Метод isdigit() определяет, является ли символ цифрой.',
      tests: [
        { input: ['nezabud dl-6'], expected: '1' },
        { input: ['l33t 3301'], expected: '6' },
        { input: ['133t 3301'], expected: '7' },
        { input: ['1029384756aaa1234567890'], expected: '20' },
        { input: ['jehfkjshfkjskd90909090'], expected: '8' }
      ]
    },
    {
      id: 22, title: 'Задача 22. (Не) Активное похудение', level: 'boss', stars: '⭐⭐⭐',
      short: 'Рассчитай плановый вес на заданный день и сравни его с текущим весом.',
      problem: 'До лета осталось 60 дней. Дни пронумерованы от 1 до 60. Начальный вес Гвидо — 100 кг, цель — 88 кг или меньше. Он худеет равномерно, на одну и ту же массу каждый день.\n\nВведи номер текущего дня и текущий вес Гвидо. Если текущий вес ниже или равен запланированному, выведи «Все идет по плану», иначе — «Что-то пошло не так».\n\nЗатем выведи строку в формате:\n#<номер дня> ДЕНЬ: ТЕКУЩИЙ ВЕС = <текущий вес> кг, ЦЕЛЬ по ВЕСУ = <цель на этот день> кг\n\nВ первый день Гвидо уже должен похудеть.',
      examples: 'Ввод:\n1\n99.9\nВывод:\nЧто-то пошло не так\n#1 ДЕНЬ: ТЕКУЩИЙ ВЕС = 99.9 кг, ЦЕЛЬ по ВЕСУ = 99.8 кг',
      starter: 'day = int(input())\ncurrent_weight = float(input())\n',
      hint: 'Общий вес, который нужно сбросить, равен 100 − 88 = 12 кг. Раздели его на 60 дней и умножь ежедневное снижение на номер дня.',
      theory: 'Ежедневное снижение веса равно 12 / 60 = 0.2 кг. Цель на день d: 100 − 0.2 * d.',
      tests: [
        { input: ['1', '99.9'], expected: 'Что-то пошло не так\n#1 ДЕНЬ: ТЕКУЩИЙ ВЕС = 99.9 кг, ЦЕЛЬ по ВЕСУ = 99.8 кг' },
        { input: ['1', '99.16'], expected: 'Все идет по плану\n#1 ДЕНЬ: ТЕКУЩИЙ ВЕС = 99.16 кг, ЦЕЛЬ по ВЕСУ = 99.8 кг' },
        { input: ['34', '93.1'], expected: 'Все идет по плану\n#34 ДЕНЬ: ТЕКУЩИЙ ВЕС = 93.1 кг, ЦЕЛЬ по ВЕСУ = 93.2 кг' },
        { input: ['35', '93.1'], expected: 'Что-то пошло не так\n#35 ДЕНЬ: ТЕКУЩИЙ ВЕС = 93.1 кг, ЦЕЛЬ по ВЕСУ = 93.0 кг' },
        { input: ['60', '87'], expected: 'Все идет по плану\n#60 ДЕНЬ: ТЕКУЩИЙ ВЕС = 87.0 кг, ЦЕЛЬ по ВЕСУ = 88.0 кг' },
        { input: ['53', '89'], expected: 'Все идет по плану\n#53 ДЕНЬ: ТЕКУЩИЙ ВЕС = 89.0 кг, ЦЕЛЬ по ВЕСУ = 89.4 кг' },
        { input: ['10', '99.15'], expected: 'Что-то пошло не так\n#10 ДЕНЬ: ТЕКУЩИЙ ВЕС = 99.15 кг, ЦЕЛЬ по ВЕСУ = 98.0 кг' },
        { input: ['16', '96.779'], expected: 'Все идет по плану\n#16 ДЕНЬ: ТЕКУЩИЙ ВЕС = 96.779 кг, ЦЕЛЬ по ВЕСУ = 96.8 кг' },
        { input: ['16', '96.8000'], expected: 'Все идет по плану\n#16 ДЕНЬ: ТЕКУЩИЙ ВЕС = 96.8 кг, ЦЕЛЬ по ВЕСУ = 96.8 кг' }
      ]
    }
  ];

  if (!lessons.some(function (item) { return Number(item.id) === LESSON_ID; })) {
    const lesson = {
      id: LESSON_ID,
      title: 'Занятие 11',
      status: 'published',
      accessDefault: false,
      subtitle: 'Строки: работа с текстом и обработка строк',
      tasks: lesson11Tasks,
      theory: [
        ['Строка', 'Строка — текст в одинарных или двойных кавычках. Пустая строка записывается как пустые кавычки. input() возвращает строку.'],
        ['Длина и операции', 'len() определяет длину строки. Оператор + объединяет строки, * повторяет строку, in проверяет наличие подстроки.'],
        ['Индексация', 'Первый символ имеет индекс 0, последний — индекс -1. Для обращения к символу используются квадратные скобки.']
      ]
    };
    lessons.push(lesson);
    lesson11Tasks.forEach(function (task, index) {
      task.lessonId = LESSON_ID;
      task.order = index + 1;
      task.diagnostics = {};
      task.key = LESSON_ID + '-' + task.id;
      allTasks.push(task);
    });
  }
  lessons.sort(function (a, b) { return Number(a.id) - Number(b.id); });
  allTasks.sort(function (a, b) {
    return Number(a.lessonId) - Number(b.lessonId) || Number(a.order || 0) - Number(b.order || 0);
  });

  state.openLessons = state.openLessons || {};
  if (state.openLessons[LESSON_ID] === undefined) {
    state.openLessons[LESSON_ID] = false;
    saveState();
  }

  let cachedProgressKey = '';
  let cachedProgress = {};

  function progressKey() {
    const identity = authSession && authSession.accountId
      ? String(authSession.accountId)
      : (authSession && authSession.role ? String(authSession.role) : 'preview');
    return 'python_strings_lesson11_progress_v1_' + identity;
  }

  function getProgress() {
    const key = progressKey();
    if (key !== cachedProgressKey) {
      cachedProgressKey = key;
      try {
        cachedProgress = JSON.parse(localStorage.getItem(key) || '{}') || {};
      } catch (error) {
        cachedProgress = {};
      }
    }
    return cachedProgress;
  }

  function saveProgress() {
    const key = progressKey();
    if (key !== cachedProgressKey) {
      cachedProgressKey = key;
      try {
        cachedProgress = JSON.parse(localStorage.getItem(key) || '{}') || {};
      } catch (error) {
        cachedProgress = {};
      }
    }
    localStorage.setItem(key, JSON.stringify(cachedProgress));
  }

  function isStudent() {
    return !!(authSession && authSession.role === 'student');
  }

  function canOpenStep(step, p) {
    if (!isStudent()) return true;
    if (step === 1) return true;
    if (step === 2) return !!p.theoryDone;
    if (step === 3) return !!p.experimentDone;
    if (step === 4) return !!p.quizDone;
    return false;
  }

  function stepperHtml(step, p) {
    const labels = [
      ['1', 'Теория'],
      ['2', 'Эксперимент'],
      ['3', 'Повторение'],
      ['4', 'Задачи']
    ];
    return '<div class="strings-stepper">' + labels.map(function (item, index) {
      const number = index + 1;
      const active = number === step ? ' active' : '';
      const done = (number === 1 && p.theoryDone) ||
        (number === 2 && p.experimentDone) ||
        (number === 3 && p.quizDone);
      const disabled = canOpenStep(number, p) ? '' : ' disabled';
      return '<button type="button" class="strings-step' + active + (done ? ' done' : '') +
        '" data-strings-step="' + number + '"' + disabled + '><strong>' + item[0] +
        '</strong><span>' + item[1] + '</span></button>';
    }).join('') + '</div>';
  }

  function theoryStepHtml() {
    function codeBlock(code) {
      return '<pre class="strings-code">' + escapeHtml(code) + '</pre>';
    }
    return '<div class="strings-lesson strings-theory">' +
      '<p class="strings-lead">Строки — это текст в Python. Разберём тему по шагам: сначала научимся получать символы, затем перебирать строку, делать срезы и пользоваться методами.</p>' +
      '<div class="strings-theory-roadmap">' +
        '<span>1. Строка и индексы</span><span>2. Перебор</span><span>3. Срезы</span><span>4. Методы и форматирование</span>' +
      '</div>' +

      '<details class="strings-theory-topic" open>' +
        '<summary><span class="strings-theory-number">01</span><span class="strings-theory-heading">Что такое строка и как получить символ</span><span class="strings-theory-tag">Основы</span></summary>' +
        '<div class="strings-theory-content">' +
          '<p>Строка — это последовательность символов: букв, цифр, пробелов и знаков препинания. Тип строковых данных в Python называется <code>str</code>.</p>' +
          '<div class="strings-theory-columns">' +
            '<article class="strings-theory-example"><h5>Как создать строку</h5>' +
              codeBlock('name = "Аня"\ncity = "Москва"\nempty = ""') +
              '<p>Текст записывают в одинарных или двойных кавычках. Пустая строка тоже является строкой.</p></article>' +
            '<article class="strings-theory-example"><h5>Длина строки</h5>' +
              codeBlock('s = "Python"\nprint(len(s))  # 6') +
              '<p><code>len()</code> возвращает количество символов. Пробелы и знаки препинания тоже считаются.</p></article>' +
          '</div>' +
          '<article class="strings-theory-example"><h5>Важно про input()</h5>' +
            '<p>Функция <code>input()</code> всегда возвращает строку, даже если пользователь ввёл число. Для вычислений преобразуй значение в число:</p>' +
            codeBlock('age = int(input())\nweight = float(input())') +
            '<p><code>int()</code> — целое число, <code>float()</code> — число с дробной частью.</p></article>' +
          '<h5 class="strings-theory-subtitle">У каждого символа есть индекс — его порядковый номер</h5>' +
          '<p>Счёт начинается с нуля, а не с единицы. Поэтому у строки из шести символов индексы от 0 до 5.</p>' +
          codeBlock('Символ:    P   y   t   h   o   n\nИндекс:    0   1   2   3   4   5\nС конца:  -6  -5  -4  -3  -2  -1') +
          '<div class="strings-theory-columns">' +
            '<article class="strings-theory-example"><h5>Положительные индексы</h5>' +
              codeBlock('s = "Python"\nprint(s[0])  # P\nprint(s[2])  # t') +
              '<p><code>s[0]</code> — первый символ, <code>s[2]</code> — третий.</p></article>' +
            '<article class="strings-theory-example"><h5>Отрицательные индексы</h5>' +
              codeBlock('s = "Python"\nprint(s[-1])  # n\nprint(s[-2])  # o') +
              '<p>Отсчёт с конца начинается с <code>-1</code>. Это удобно, когда нужен последний или предпоследний символ.</p></article>' +
          '</div>' +
          '<article class="strings-theory-example"><h5>Операции со строками</h5>' +
            codeBlock('s = "Py"\nprint(s + "thon")  # Python\nprint(s * 3)       # PyPyPy\nprint("th" in "Python")  # True') +
            '<p><code>+</code> соединяет строки, <code>*</code> повторяет строку, <code>in</code> проверяет, есть ли символ или часть текста внутри строки.</p></article>' +
          '<div class="strings-theory-note"><strong>Запомни:</strong> если обратиться к несуществующему индексу, Python выдаст ошибку <code>IndexError</code>. У строки длиной 6 нет символа с индексом 6.</div>' +
        '</div>' +
      '</details>' +

      '<details class="strings-theory-topic">' +
        '<summary><span class="strings-theory-number">02</span><span class="strings-theory-heading">Как перебирать строку</span><span class="strings-theory-tag">Цикл for</span></summary>' +
        '<div class="strings-theory-content">' +
          '<p>Строка состоит из символов. Цикл <code>for</code> позволяет пройти по ним по очереди — от первого до последнего.</p>' +
          '<div class="strings-theory-columns">' +
            '<article class="strings-theory-example"><h5>Когда нужен сам символ</h5>' +
              codeBlock('s = "cat"\nfor symbol in s:\n    print(symbol)') +
              '<p>Переменная <code>symbol</code> по очереди получает значения <code>"c"</code>, <code>"a"</code> и <code>"t"</code>.</p></article>' +
            '<article class="strings-theory-example"><h5>Когда нужен индекс</h5>' +
              codeBlock('s = "cat"\nfor i in range(len(s)):\n    print(i, s[i])') +
              '<p><code>range(len(s))</code> создаёт индексы от 0 до последнего индекса строки.</p></article>' +
          '</div>' +
          '<h5 class="strings-theory-subtitle">Можно менять шаг цикла</h5>' +
          '<p>В <code>range(начало, конец, шаг)</code> конечное значение не включается. Если шаг равен 2, цикл берёт каждый второй индекс.</p>' +
          '<div class="strings-theory-columns">' +
            '<article class="strings-theory-example"><h5>Только чётные индексы</h5>' +
              codeBlock('s = "abcdef"\nfor i in range(0, len(s), 2):\n    print(s[i])') +
              '<p>Будут выведены символы с индексами 0, 2 и 4: a, c, e.</p></article>' +
            '<article class="strings-theory-example"><h5>В обратном порядке</h5>' +
              codeBlock('s = "abc"\nfor i in range(len(s) - 1, -1, -1):\n    print(s[i])') +
              '<p>Начинаем с последнего индекса и уменьшаем его на 1. Получим c, b, a.</p></article>' +
          '</div>' +
          '<article class="strings-theory-example"><h5>Пример: сумма цифр в строке</h5>' +
            '<p>Если строка содержит только цифры, каждый символ можно превратить в число с помощью <code>int()</code> и прибавить к общей сумме.</p>' +
            codeBlock('s = "2514"\ntotal = 0\nfor symbol in s:\n    total = total + int(symbol)\nprint(total)  # 12') +
          '</article>' +
          '<div class="strings-theory-note"><strong>Как выбрать способ перебора?</strong><br>Если нужен только символ — <code>for symbol in s</code>. Если нужно знать позицию символа или выбирать определённые индексы — <code>for i in range(len(s))</code>.</div>' +
        '</div>' +
      '</details>' +

      '<details class="strings-theory-topic">' +
        '<summary><span class="strings-theory-number">03</span><span class="strings-theory-heading">Срезы строк</span><span class="strings-theory-tag">Части строки</span></summary>' +
        '<div class="strings-theory-content">' +
          '<p>Срез позволяет получить не один символ, а целую часть строки. Для этого используются квадратные скобки и двоеточия.</p>' +
          '<div class="strings-theory-note strings-theory-syntax"><strong>Общий вид:</strong> <code>s[начало:конец:шаг]</code><br>Начало включается, конец не включается. Шаг показывает, через сколько символов брать следующий.</div>' +
          '<article class="strings-theory-example"><h5>Основные варианты</h5>' +
            codeBlock('s = "Python"\nprint(s[:3])    # Pyt\nprint(s[2:])    # thon\nprint(s[-3:])   # hon\nprint(s[:-2])   # Pyth\nprint(s[1:-1])  # ytho') +
            '<p>Если начало не указано, берём с начала строки. Если конец не указан, берём до конца строки.</p></article>' +
          '<div class="strings-theory-columns">' +
            '<article class="strings-theory-example"><h5>Срез с шагом</h5>' +
              codeBlock('s = "Python"\nprint(s[::2])   # Pto\nprint(s[1::2])  # yhn') +
              '<p><code>s[::2]</code> берёт символы с индексами 0, 2, 4. <code>s[1::2]</code> — с индексами 1, 3, 5.</p></article>' +
            '<article class="strings-theory-example"><h5>Обратный порядок</h5>' +
              codeBlock('s = "Python"\nprint(s[::-1])  # nohtyP\nprint(s[::-2])  # nhy') +
              '<p>Отрицательный шаг означает, что мы движемся от конца строки к началу.</p></article>' +
          '</div>' +
          '<div class="strings-theory-note"><strong>Частые срезы:</strong><br><code>s[:5]</code> — первые пять символов;<br><code>s[-2]</code> — предпоследний символ;<br><code>s[1:-1]</code> — строка без первого и последнего символов;<br><code>s[::-1]</code> — строка в обратном порядке.</div>' +
        '</div>' +
      '</details>' +

      '<details class="strings-theory-topic">' +
        '<summary><span class="strings-theory-number">04</span><span class="strings-theory-heading">Методы строк, проверки и форматирование</span><span class="strings-theory-tag">Инструменты</span></summary>' +
        '<div class="strings-theory-content">' +
          '<p>Методы помогают быстро проверить строку или посчитать нужные символы. Метод записывается после строки через точку. Оператор in — отдельная проверка: он записывается между двумя значениями.</p>' +
          '<div class="strings-theory-method-grid">' +
            '<article class="strings-theory-method"><code>count("x")</code><p>Считает, сколько раз символ или часть текста встречается в строке.</p></article>' +
            '<article class="strings-theory-method"><code>lower()</code><p>Переводит буквы строки в нижний регистр.</p></article>' +
            '<article class="strings-theory-method"><code>islower()</code><p>Проверяет, является ли символ строчной буквой.</p></article>' +
            '<article class="strings-theory-method"><code>isdigit()</code><p>Проверяет, является ли символ цифрой.</p></article>' +
            '<article class="strings-theory-method"><code>split()</code><p>Разбивает строку на список слов.</p></article>' +
            '<article class="strings-theory-method"><code>оператор in</code><p>Проверяет, содержится ли символ или подстрока в строке.</p></article>' +
          '</div>' +
          '<article class="strings-theory-example"><h5>Посчитать количество символов</h5>' +
            codeBlock('s = "+*hello_world*+"\nprint(s.count("+"))  # 2\nprint(s.count("*"))  # 2') +
            '<p><code>count()</code> считает непересекающиеся вхождения. Например, <code>"1111".count("11")</code> вернёт 2, а не 3.</p></article>' +
          '<div class="strings-theory-columns">' +
            '<article class="strings-theory-example"><h5>Не зависеть от регистра</h5>' +
              codeBlock('s = "Я очень ХОРОШИЙ ученик"\nif "хорош" in s.lower():\n    print("YES")\nelse:\n    print("NO")') +
              '<p>Сначала приводим строку к нижнему регистру, затем ищем нужную часть с помощью <code>in</code>.</p></article>' +
            '<article class="strings-theory-example"><h5>Проверить отдельные символы</h5>' +
              codeBlock('s = "a7b2!"\nfor symbol in s:\n    if symbol.isdigit():\n        print(symbol)') +
              '<p><code>isdigit()</code> вернёт <code>True</code> для цифр 7 и 2. Для букв и знаков — <code>False</code>.</p></article>' +
          '</div>' +
          '<article class="strings-theory-example"><h5>Проверить гласные и согласные</h5>' +
            '<p>Оператор <code>in</code> проверяет, входит ли символ в строку с набором букв. Так можно разделить гласные и согласные.</p>' +
            codeBlock('vowels = "ауоыиэяюе"\nconsonants = "бвгджзйклмнпрстфхцчшщ"\ns = input().lower()\nvowels_count = 0\nconsonants_count = 0\nfor symbol in s:\n    if symbol in vowels:\n        vowels_count += 1\n    elif symbol in consonants:\n        consonants_count += 1') +
            '<p>Знаки препинания, пробелы и буква ё не попадут ни в один из двух счётчиков.</p></article>' +
          '<div class="strings-theory-columns">' +
            '<article class="strings-theory-example"><h5>Посчитать строчные буквы</h5>' +
              codeBlock('s = "abcAB"\ncount = 0\nfor symbol in s:\n    if symbol.islower():\n        count += 1\nprint(count)  # 3') +
              '<p><code>islower()</code> удобно использовать внутри цикла, когда нужно проверить каждый символ.</p></article>' +
            '<article class="strings-theory-example"><h5>Посчитать слова</h5>' +
              codeBlock("s = 'one two three'\nwords = s.split()\nprint(words)      # список из трёх слов\nprint(len(words))  # 3") +
              '<p><code>split()</code> разбивает текст на слова, а <code>len()</code> считает, сколько слов получилось.</p></article>' +
          '</div>' +
          '<article class="strings-theory-example"><h5>Форматирование: f-строки</h5>' +
            '<p>Если нужно вывести текст вместе со значениями переменных, поставь перед кавычками букву <code>f</code>. Названия переменных записываются внутри фигурных скобок.</p>' +
            codeBlock('day = 16\nweight = 96.8\ntarget = 96.8\nprint(f"#{day} ДЕНЬ: ТЕКУЩИЙ ВЕС = {weight} кг, ЦЕЛЬ по ВЕСУ = {target:.1f} кг")') +
            '<p>Запись <code>{target:.1f}</code> выводит число с одним знаком после точки. Это полезно, когда нужно оформить результат вычислений аккуратно.</p></article>' +
          '<div class="strings-theory-note"><strong>Какой инструмент выбрать?</strong><br>Нужно посчитать вхождения — <code>count()</code>.<br>Найти слово без учёта регистра — <code>lower()</code> вместе с <code>in</code>.<br>Проверить символ — <code>islower()</code> или <code>isdigit()</code>.<br>Посчитать слова — <code>split()</code> и <code>len()</code>.<br>Вставить значения в текст — f-строка.</div>' +
        '</div>' +
      '</details>' +

      '<div class="strings-theory-note"><strong>Где пригодятся эти темы в задачнике?</strong><br>Индексы — задачи 1–5; перебор строки — задачи 3, 4, 6, 7, 9, 17 и 21; срезы — задачи 10–15; методы и проверки — задачи 8–9 и 16–21; форматирование — задача 22.</div>' +
      '<div class="strings-theory-finish"><strong>Главная мысль:</strong> строка — это последовательность символов. Мы можем обратиться к символу по индексу, перебрать строку циклом, взять нужную часть срезом, проверить или посчитать символы методами и красиво вывести результат.</div>' +
      '</div>';
  }

  function experimentStepHtml(p) {
    return '<div class="strings-lesson">' +
      '<p class="strings-lead">Теперь не просто смотри на код — меняй его и запускай в настоящем терминале сайта.</p>' +
      '<article class="strings-theory-card"><h4>Исходная программа</h4>' +
        '<pre class="strings-code">' + escapeHtml(EXPERIMENT_CODE) + '</pre>' +
        '<ol class="strings-experiment-list">' +
          '<li>Замени слово <code>Python</code> на своё имя или другое слово из нескольких букв.</li>' +
          '<li>Добавь вывод третьего символа: <code>s[2]</code>.</li>' +
          '<li>Добавь вывод предпоследнего символа: <code>s[-2]</code>.</li>' +
          '<li>Попробуй обратиться к <code>s[20]</code>. Посмотри, какая ошибка появится.</li><li>Удали эту строку и запусти программу ещё раз без ошибки.</li>' +
        '</ol>' +
        '<p class="strings-muted">Код эксперимента сохранится отдельно от решений задач. Редактор и терминал — те же, что используются на остальных занятиях.</p>' +
      '</article>' +
      '<div class="strings-callout">' + (p.experimentDone
        ? 'Эксперимент выполнен. Можно повторить его или перейти к вопросам.'
        : 'Чтобы перейти дальше, измени программу и хотя бы один раз успешно запусти её.') + '</div>' +
      '<div class="strings-actions"><button type="button" class="strings-btn" id="stringsOpenExperiment">⌨️ Открыть редактор и терминал</button></div>' +
      '</div>';
  }

  function quizStepHtml(p) {
    const doneText = p.quizDone
      ? '<div class="strings-callout"><strong>Повторение пройдено:</strong> ' +
        String(p.quizScore || 0) + ' из ' + String(p.quizTotal || 2) + ' правильных ответов.</div>'
      : '<p class="strings-muted">Впиши результат выполнения программы в поле. После проверки увидишь правильный ответ и объяснение.</p>';
    return '<div class="strings-lesson">' +
      '<p class="strings-lead">Проверь, понял ли ты индексацию и операции над строками. Сначала попробуй решить самостоятельно.</p>' +
      '<article class="strings-theory-card"><h4>Вопрос 1</h4>' +
        '<pre class="strings-code">s = \'abcdefg\'\nprint(s[0] + s[2] + s[4] + s[6])</pre>' +
        '<p>Какие символы будут соединены?</p></article>' +
      '<article class="strings-theory-card"><h4>Вопрос 2</h4>' +
        '<pre class="strings-code">s = \'abcdefg\'\nprint(s[0]*3 + s[-1]*3 + s[3]*2 + s[3]*2)</pre>' +
        '<p>Что получится после повторения и объединения символов?</p></article>' +
      doneText +
      '<div class="strings-actions"><button type="button" class="strings-btn" id="stringsStartQuiz">' +
        (p.quizDone ? '↻ Пройти вопросы ещё раз' : '🧠 Начать повторение') + '</button></div>' +
      '</div>';
  }

  function taskCardHtml(key, title, description, extra) {
    const task = allTasks.find(function (item) { return item.key === key; });
    if (!task) return '';
    const solved = taskCompletionConfirmed(task);
    const available = taskIsAvailable(task);
    const statusText = solved ? '✓ Решена' : (available ? 'Можно открыть' : '🔒 Сначала предыдущие задачи');
    return '<article class="strings-task">' +
      '<div class="strings-task-head"><strong>' + escapeHtml(title) + '</strong>' +
      '<span class="strings-task-status' + (solved ? ' done' : '') + '">' + statusText + '</span></div>' +
      '<p>' + escapeHtml(description) + '</p>' +
      '<button type="button" class="strings-btn' + (extra ? ' secondary' : '') +
      '" data-strings-task="' + key + '"' + (available ? '' : ' disabled') + '>' +
      (solved ? 'Открыть решение' : 'Решить задачу') + '</button>' +
      '</article>';
  }
  function tasksStepHtml() {
    const visibleTasks = lesson11Tasks.filter(function (task) {
      return !(isStudent() && task.hiddenFromStudent === true);
    });
    const completed = visibleTasks.filter(taskCompletionConfirmed).length;
    const groups = [
      { level: 'base', title: 'БАЗОВЫЙ УРОВЕНЬ' },
      { level: 'medium', title: 'СРЕДНИЙ УРОВЕНЬ' },
      { level: 'hard', title: 'СУПЕР / ДОПОЛНИТЕЛЬНЫЕ' },
      { level: 'boss', title: 'BOSS' }
    ];
    let html = '<div class="strings-lesson">' +
      '<p class="strings-lead">Все задачи из исходного задачника. Решай их сверху вниз. Для запуска и проверки используй редактор Python и терминал сайта.</p>' +
      '<div class="strings-progress-line"><strong>Решено: ' + completed + ' / ' + visibleTasks.length + '</strong></div>';
    groups.forEach(function (group) {
      const tasks = visibleTasks.filter(function (task) { return task.level === group.level; });
      if (!tasks.length) return;
      html += '<h4 class="strings-section-title">' + group.title + '</h4>' +
        '<div class="strings-task-list">';
      tasks.forEach(function (task) {
        html += taskCardHtml(task.key, task.title, task.short, false);
      });
      html += '</div>';
    });
    html += '<p class="strings-muted">Следующая задача откроется после успешной проверки и подтверждённого сохранения предыдущей. Все 22 задания остаются видны в списке.</p></div>';
    return html;
  }
  function footerHtml(step, p) {
    if (step === 1) {
      return '<div class="strings-footer"><span class="strings-muted">Шаг 1 из 4</span>' +
        '<button type="button" class="strings-btn" id="stringsNextStep">Перейти к эксперименту →</button></div>';
    }
    if (step === 2) {
      return '<div class="strings-footer"><button type="button" class="strings-btn secondary" data-strings-step="1">← Назад</button>' +
        '<button type="button" class="strings-btn" id="stringsNextStep"' + (p.experimentDone ? '' : ' disabled') + '>К вопросам →</button></div>';
    }
    if (step === 3) {
      return '<div class="strings-footer"><button type="button" class="strings-btn secondary" data-strings-step="2">← Назад</button>' +
        '<button type="button" class="strings-btn" id="stringsNextStep"' + (p.quizDone ? '' : ' disabled') + '>К задачам →</button></div>';
    }
    return '<div class="strings-footer"><button type="button" class="strings-btn secondary" data-strings-step="1">Вернуться к теории</button>' +
      '<span class="strings-muted">Все 22 задачи открываются по порядку после подтверждения предыдущей.</span></div>';
  }

  function openStringsLesson() {
    const p = getProgress();
    p.theoryDone = true;
    saveProgress();

    modalTitle.textContent = 'Занятие 11 · Строки';
    modalBody.innerHTML =
      '<div class="strings-lesson-shell strings-theory-only">' +
        theoryStepHtml() +
      '</div>';
    if (theoryModal) theoryModal.classList.add('strings-modal');
    openModal(theoryModal);
  }

  function ensureReturnButton() {
    let button = document.getElementById('stringsReturnButton');
    if (!button) {
      button = document.createElement('button');
      button.type = 'button';
      button.id = 'stringsReturnButton';
      button.className = 'strings-return-button';
      button.textContent = '← Вернуться к уроку';
      const card = document.getElementById('editorCard');
      if (card) card.insertBefore(button, card.firstChild);
    }
    button.hidden = false;
    button.onclick = function () {
      const p = getProgress();
      if (!p.experimentRan) {
        showStatus('warning', 'Сначала запусти программу в терминале и посмотри на результат. После этого можно вернуться к уроку.');
        return;
      }
      p.experimentDone = true;
      p.currentStep = 3;
      saveProgress();
      button.hidden = true;
      state.currentKey = '11-1';
      saveState();
      leaveFreeTerminal();
      openStringsLesson(3);
    };
    return button;
  }

  function openStringsExperiment() {
    if (!lessonIsVisibleForCurrentStudent(LESSON_ID)) {
      showStatus('warning', 'Преподаватель пока не открыл это занятие.');
      return;
    }
    const p = getProgress();
    if (!p.experimentDone) {
      p.experimentRan = false;
      saveProgress();
    }
    closeModal(theoryModal);
    openFreeTerminal(LESSON_ID);
    freeTerminalLesson = EXPERIMENT_KEY;
    if (typeof freeTerminalCodes[EXPERIMENT_KEY] !== 'string') {
      freeTerminalCodes[EXPERIMENT_KEY] = EXPERIMENT_CODE;
    }
    state.freeTerminalCodes = freeTerminalCodes;
    saveState();
    editor.setValue(freeTerminalCodes[EXPERIMENT_KEY]);
    lessonBadge.textContent = 'ЗАНЯТИЕ 11 · ЭКСПЕРИМЕНТ';
    taskTitle.textContent = 'Эксперимент: знакомство со строкой';
    taskShort.textContent = 'Измени код, запусти его и проверь, как работают длина, индексы и операции со строками.';
    ensureReturnButton();
    editor.focus();
  }

  window.lesson11QuizQuestions = [
    {
      type: 'text',
      q: 'Что покажет приведённый ниже код?',
      code: "s = 'abcdefg'\nprint(s[0] + s[2] + s[4] + s[6])",
      answer: 'aceg',
      why: 'Берём символы с индексами 0, 2, 4 и 6: a, c, e, g. Оператор + соединяет их в строку aceg.'
    },
    {
      type: 'text',
      q: 'Что покажет приведённый ниже код?',
      code: "s = 'abcdefg'\nprint(s[0]*3 + s[-1]*3 + s[3]*2 + s[3]*2)",
      answer: 'aaagggdddd',
      why: 'Первый символ повторяется три раза: aaa. Последний — три раза: ggg. Символ с индексом 3 — d, он повторяется четыре раза: dddd. Всё объединяется в aaagggdddd.'
    }
  ];

  window.answerQuizText = function (rawAnswer) {
    if (quizState.answered) return;
    const question = activeQuizQuestions[quizState.index];
    if (!question || question.type !== 'text') return;
    const answer = String(rawAnswer == null ? '' : rawAnswer).trim();
    if (!answer) {
      const input = document.getElementById('quizTextAnswer');
      if (input) input.focus();
      return;
    }
    const correct = answer === String(question.answer);
    quizState.answered = true;
    quizState.answers[quizState.index] = answer;
    if (correct) quizState.score++;
    const input = document.getElementById('quizTextAnswer');
    const submit = document.getElementById('quizTextSubmit');
    if (input) input.disabled = true;
    if (submit) submit.disabled = true;
    const feedback = document.getElementById('quizFeedback');
    feedback.hidden = false;
    feedback.className = 'quiz-feedback ' + (correct ? 'correct' : 'wrong');
    feedback.innerHTML = (correct ? '✓ Правильно!' : '✗ Пока неверно.') +
      '<div class="quiz-correct-answer">Правильный ответ: ' + escapeHtml(question.answer) + '</div>' +
      '<div>' + escapeHtml(question.why) + '</div>';
    document.getElementById('quizScoreText').textContent = quizScoreLabel();
    const next = document.getElementById('quizNextButton');
    if (quizState.index < activeQuizQuestions.length - 1) {
      next.disabled = false;
      next.textContent = 'Следующий вопрос →';
    } else {
      next.disabled = false;
      next.textContent = 'Показать итог';
    }
  };

  const baseRenderNav = renderNav;
  window.renderNav = function () {
    lessons.sort(function (a, b) { return Number(a.id) - Number(b.id); });
    allTasks.sort(function (a, b) {
      return Number(a.lessonId) - Number(b.lessonId) || Number(a.order || 0) - Number(b.order || 0);
    });
    if (state.openLessons[LESSON_ID] === undefined) { state.openLessons[LESSON_ID] = true; saveState(); }
    baseRenderNav();
    const nav = document.getElementById('lessonNav');
    if (!nav) return;
    const item = Array.from(nav.querySelectorAll('.lesson')).find(function (node) {
      const title = node.querySelector('.lesson-head-title strong');
      return title && title.textContent.indexOf('Занятие 11') >= 0;
    });
    if (!item) return;
    const body = item.querySelector('.lesson-body');
    if (!body) return;
    // У занятия 11 две отдельные точки входа: теория и повторение.
    // Удаляем старую объединённую кнопку и стандартные элементы навигации,
    // чтобы не показывать дубли и не менять список задач.
    body.querySelectorAll('.lesson-theory-link:not(.free-terminal-link),.free-terminal-link,.quiz-nav-link,.level-title,.task-button,.task-locked-note,.strings-nav-note')
      .forEach(function (node) { node.remove(); });

    const theoryNavButton = document.createElement('button');
    theoryNavButton.type = 'button';
    theoryNavButton.className = 'lesson-theory-link strings-nav-action';
    theoryNavButton.textContent = '📖 Теория';
    theoryNavButton.title = 'Открыть теорию занятия 11: строки';
    theoryNavButton.onclick = function () { openStringsLesson(1); };
    body.appendChild(theoryNavButton);

    const reviewNavButton = document.createElement('button');
    reviewNavButton.type = 'button';
    reviewNavButton.className = 'lesson-theory-link strings-nav-action';
    reviewNavButton.textContent = '🧠 Повторение изученного';
    reviewNavButton.title = 'Проверить знания по теме «Строки»';
    reviewNavButton.onclick = function () { openQuiz(null, LESSON_ID); };
    body.appendChild(reviewNavButton);

    const routeNote = document.createElement('div');
    routeNote.className = 'strings-nav-note';
    routeNote.textContent = 'Сначала изучи теорию, затем пройди повторение. После этого решай задачи сверху вниз.';
    body.appendChild(routeNote);

    const taskSectionTitle = document.createElement('div');
    taskSectionTitle.className = 'level-title';
    taskSectionTitle.textContent = 'ЗАДАЧИ';
    body.appendChild(taskSectionTitle);

    const visibleTasks = lesson11Tasks.filter(function (task) {
      return !(isStudent() && task.hiddenFromStudent === true);
    });
    const groupLabels = {
      base: 'БАЗОВЫЙ УРОВЕНЬ',
      medium: 'СРЕДНИЙ УРОВЕНЬ',
      hard: 'СУПЕР / ДОПОЛНИТЕЛЬНЫЕ',
      boss: 'BOSS',
      homework: 'ДОМАШНЕЕ ЗАДАНИЕ'
    };
    ['base', 'medium', 'hard', 'boss', 'homework'].forEach(function (level) {
      const tasks = visibleTasks.filter(function (task) { return task.level === level; });
      if (!tasks.length) return;

      const levelTitle = document.createElement('div');
      levelTitle.className = 'level-title';
      levelTitle.textContent = groupLabels[level];
      body.appendChild(levelTitle);

      tasks.forEach(function (task) {
        const available = !isStudent() ||
          (typeof window.taskIsAvailable === 'function' && window.taskIsAvailable(task));
        const locked = isStudent() && !available;
        const solved = taskCompletionConfirmed(task);
        const manuallyOpened = taskManuallyOpened(task);
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'task-button' +
          (task.key === state.currentKey ? ' active' : '') +
          (solved ? ' solved' : '') +
          (locked ? ' strings-task-locked' : '');
        button.innerHTML =
          '<span class="task-stars">' + (task.stars || '') + '</span>' +
          '<span>' + escapeHtml(task.title) + '</span>' +
          '<span class="task-manual-open" title="' +
            (manuallyOpened ? 'Открыто преподавателем' : (locked ? 'Пока закрыта' : '')) +
          '">' + (locked ? '🔒' : (manuallyOpened ? '🔓' : '')) + '</span>' +
          '<span class="task-check">' + (solved ? '✓' : '') + '</span>';

        if (locked) {
          const message = !getProgress().quizDone
            ? 'Сначала изучи теорию и пройди повторение изученного.'
            : 'Сначала реши предыдущую задачу и дождись подтверждения сохранения результата.';
          button.title = message;
          button.setAttribute('aria-disabled', 'true');
          button.onclick = function () { showStatus('warning', message); };
        } else {
          button.onclick = function () { selectTask(task.key); };
        }
        body.appendChild(button);
      });
    });
  };

  const baseTheoryButtonClick = theoryButton.onclick;
  const baseLoadTask = loadTask;
  window.loadTask = function () {
    const result = baseLoadTask.apply(this, arguments);
    try {
      if (Number(currentTask().lessonId) === LESSON_ID) {
        theoryButton.textContent = '← Вернуться к уроку';
        theoryButton.onclick = function () { openStringsLesson(); };
      } else {
        theoryButton.textContent = '📖 Теория занятия';
        if (baseTheoryButtonClick) theoryButton.onclick = baseTheoryButtonClick;
      }
    } catch (error) {}
    return result;
  };

  const baseTaskIsAvailable = taskIsAvailable;
  window.taskIsAvailable = function (task) {
    if (task && Number(task.lessonId) === LESSON_ID && isStudent()) {
      if (!lessonIsVisibleForCurrentStudent(LESSON_ID)) return false;
      if (taskManuallyOpened(task) || taskCompletionConfirmed(task)) return true;
      const p = getProgress();
      if (!p.quizDone) return false;
      const previousTasks = lesson11Tasks.filter(function (item) {
        return Number(item.id) < Number(task.id) && !(item.hiddenFromStudent === true && isStudent());
      });
      return previousTasks.every(taskCompletionConfirmed);
    }
    return baseTaskIsAvailable(task);
  };


  const baseRunInteractive = runInteractive;
  const stringsRunInteractive = async function () {
    const experimentKey = freeTerminalLesson;
    await baseRunInteractive.apply(this, arguments);
    if (experimentKey === EXPERIMENT_KEY && status.classList.contains('success')) {
      const p = getProgress();
      p.experimentRan = true;
      saveProgress();
    }
  };
  window.runInteractive = stringsRunInteractive;
  interactiveRunButton.onclick = stringsRunInteractive;

  const baseFinishQuiz = finishQuiz;
  window.finishQuiz = async function () {
    const stringsQuiz = Number(activeQuizLesson) === LESSON_ID;
    await baseFinishQuiz.apply(this, arguments);
    if (stringsQuiz && quizState.finished) {
      const p = getProgress();
      p.quizDone = true;
      p.quizScore = Number(quizState.score) || 0;
      p.quizTotal = activeQuizQuestions.length;
      p.currentStep = 4;
      saveProgress();
    }
  };

  const baseCloseQuiz = closeQuiz;
  window.closeQuiz = function () {
    return baseCloseQuiz.apply(this, arguments);
  };

  const baseLeaveFreeTerminal = leaveFreeTerminal;
  window.leaveFreeTerminal = function () {
    const result = baseLeaveFreeTerminal.apply(this, arguments);
    const button = document.getElementById('stringsReturnButton');
    if (button) button.hidden = true;
    return result;
  };

  window.openStringsLesson = openStringsLesson;

  const style = document.createElement('style');
  style.id = 'strings-lesson-styles';
  style.textContent =
    '.strings-modal .modal-content{max-width:900px;width:min(94vw,900px)}' +
    '.strings-lesson-shell{max-width:100%;color:#202938;font-size:14px;line-height:1.55}' +
    '.strings-stepper{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;margin:0 0 16px}' +
    '.strings-step{display:flex;align-items:center;justify-content:center;gap:6px;border:1px solid #dfe5ec;border-radius:11px;background:#f7f8fa;color:#344054;padding:9px 5px;font-size:12px;cursor:pointer}' +
    '.strings-step span{white-space:nowrap}' +
    '.strings-step.active{background:#eaf3ff;border-color:#84b8ed;color:#174b7a}' +
    '.strings-step.done{border-color:#9bd4b2}' +
    '.strings-step:disabled{opacity:.42;cursor:not-allowed}' +
    '.strings-lead{font-size:15px;font-weight:600;margin:0 0 14px}' +
    '.strings-card-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}' +
    '.strings-theory-card{border:1px solid #e2e7ee;border-radius:13px;background:#fff;padding:13px;margin:0 0 10px}' +
    '.strings-theory-card h4{font-size:14px;margin:0 0 7px}' +
    '.strings-theory-card p{margin:6px 0}' +
    '.strings-code{display:block;white-space:pre;overflow:auto;background:#f1f3f6;border-radius:9px;padding:11px;font:12px/1.5 ui-monospace,SFMono-Regular,Consolas,monospace;color:#202938;margin:8px 0}' +
    '.strings-muted{font-size:12px;color:#667085}' +
    '.strings-callout{margin-top:12px;padding:11px 13px;border:1px solid #e7d9a8;border-radius:11px;background:#fff9e9}' +
    '.strings-experiment-list{padding-left:22px;margin:12px 0}' +
    '.strings-experiment-list li{margin:6px 0}' +
    '.strings-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}' +
    '.strings-btn{border:0;border-radius:10px;padding:10px 14px;background:#216eae;color:#fff;font-weight:600;cursor:pointer}' +
    '.strings-btn.secondary{background:#eef1f5;color:#253044}' +
    '.strings-btn:disabled{opacity:.42;cursor:not-allowed}' +
    '.strings-footer{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:16px;padding-top:13px;border-top:1px solid #e7ebf0}' +
    '.strings-section-title{font-size:14px;margin:14px 0 8px}' +
    '.strings-extra-title{margin-top:20px}' +
    '.strings-task-list{display:grid;gap:9px}' +
    '.strings-task{border:1px solid #e2e7ee;border-radius:12px;background:#fff;padding:12px}' +
    '.strings-task-head{display:flex;align-items:center;justify-content:space-between;gap:10px}' +
    '.strings-task p{margin:7px 0;color:#475467;font-size:13px}' +
    '.strings-task-status{font-size:11px;color:#667085;white-space:nowrap}' +
    '.strings-task-status.done{color:#16834f;font-weight:700}' +
    '.strings-progress-line{padding:9px 11px;background:#f2f5f8;border-radius:9px;margin:0 0 12px}' +
    '.strings-nav-action{display:block;width:100%;text-align:left;font-weight:700}' +
    '.strings-nav-action:hover{background:#3a4355;color:#fff}' +
    '.strings-nav-note{font-size:11px;color:#667085;line-height:1.4;padding:7px 10px}' +
    '.quiz-text-answer{display:flex;gap:9px;align-items:center;margin:12px 0}' +
    '.quiz-text-answer input{flex:1;min-width:0;padding:12px 13px;border:1px solid #d2d8e0;border-radius:9px;font-size:14px;background:#fff;color:#202938}' +
    '.quiz-text-answer button{padding:11px 15px;border:0;border-radius:9px;background:#216eae;color:#fff;font-weight:600;cursor:pointer}' +
    '.quiz-text-answer button:disabled{opacity:.5;cursor:not-allowed}' +
    '.strings-return-button{display:block;margin:0 0 12px;padding:9px 13px;border:1px solid #d8e0e9;border-radius:9px;background:#f4f6f8;color:#253044;font-weight:600;cursor:pointer}' +
    '.task-button.strings-task-locked{color:#9aa3b3;opacity:.78;cursor:not-allowed}' +
    '.task-button.strings-task-locked:hover{background:transparent}' +
    '.task-button.strings-task-locked .task-stars{opacity:.55}' +
    '@media(max-width:650px){.strings-card-grid{grid-template-columns:1fr}.strings-step{flex-direction:column;gap:2px}.strings-footer{align-items:stretch;flex-wrap:wrap}.strings-footer .strings-btn{flex:1}.strings-task-head{align-items:flex-start;flex-direction:column}}';
  style.textContent += ".strings-theory-only{background:#fffdfb;border-radius:18px;padding:2px 2px 12px}\n.strings-theory-only .strings-theory{max-width:100%;color:#302d40;font-size:14px;line-height:1.7}\n.strings-theory-only .strings-lead{position:relative;margin:0 0 16px;padding:20px 21px 19px;border:1px solid #eee8ff;border-radius:18px;background:linear-gradient(125deg,#f3efff 0%,#f0f9f5 54%,#fff4eb 100%);font-size:15px;line-height:1.65;font-weight:600;color:#343047;box-shadow:0 5px 18px rgba(67,54,112,.05)}\n.strings-theory-only .strings-lead:before{content:'PYTHON  /  СТРОКИ';display:block;margin:0 0 7px;color:#8069c8;font-size:10px;font-weight:800;letter-spacing:1.5px}\n.strings-theory-only .strings-theory-roadmap{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 18px}\n.strings-theory-only .strings-theory-roadmap span{display:inline-flex;align-items:center;padding:7px 11px;border:1px solid #e8e4f2;border-radius:999px;background:#fff;color:#5a536d;font-size:11px;font-weight:700;box-shadow:0 2px 6px rgba(42,35,70,.035)}\n.strings-theory-only .strings-theory-topic{--theory-accent:#8b75d5;--theory-soft:#f3efff;--theory-border:#e6defb;border:1px solid var(--theory-border);border-radius:17px;background:#fff;margin:0 0 14px;overflow:hidden;box-shadow:0 5px 16px rgba(44,37,75,.045)}\n.strings-theory-only .strings-theory-topic:nth-of-type(1){--theory-accent:#8b75d5;--theory-soft:#f3efff;--theory-border:#e6defb}\n.strings-theory-only .strings-theory-topic:nth-of-type(2){--theory-accent:#319b80;--theory-soft:#eaf8f2;--theory-border:#d5eee4}\n.strings-theory-only .strings-theory-topic:nth-of-type(3){--theory-accent:#d78a55;--theory-soft:#fff2e8;--theory-border:#f5e1d1}\n.strings-theory-only .strings-theory-topic:nth-of-type(4){--theory-accent:#5688d5;--theory-soft:#edf4ff;--theory-border:#dce8fa}\n.strings-theory-only .strings-theory-topic>summary{list-style:none;display:flex;align-items:center;gap:12px;padding:15px 17px;cursor:pointer;background:var(--theory-soft);font-weight:700;color:#302d40;transition:filter .15s ease}\n.strings-theory-only .strings-theory-topic>summary::-webkit-details-marker{display:none}\n.strings-theory-only .strings-theory-topic>summary:hover{filter:brightness(.985)}\n.strings-theory-only .strings-theory-topic>summary:after{content:'＋';margin-left:auto;color:var(--theory-accent);font-size:19px;font-weight:500}\n.strings-theory-only .strings-theory-topic[open]>summary{border-bottom:1px solid var(--theory-border)}\n.strings-theory-only .strings-theory-topic[open]>summary:after{content:'−'}\n.strings-theory-only .strings-theory-number{display:inline-flex;align-items:center;justify-content:center;flex:0 0 36px;width:36px;height:36px;border-radius:12px;background:#fff;color:var(--theory-accent);font-size:12px;font-weight:800;box-shadow:0 2px 7px rgba(40,35,60,.06)}\n.strings-theory-only .strings-theory-heading{font-size:15px;line-height:1.4;letter-spacing:-.15px}\n.strings-theory-only .strings-theory-tag{margin-left:auto;padding:5px 9px;border-radius:999px;background:rgba(255,255,255,.82);color:var(--theory-accent);font-size:10px;font-weight:700;white-space:nowrap}\n.strings-theory-only .strings-theory-content{padding:18px 19px 20px}\n.strings-theory-only .strings-theory-content>p{margin:0 0 13px;color:#514d61;font-size:14px;line-height:1.75}\n.strings-theory-only .strings-theory-content>p:first-child{margin-top:0}\n.strings-theory-only .strings-theory-content code{padding:2px 5px;border-radius:5px;background:#f1eef9;color:#6653a5;font-size:.92em;font-weight:650}\n.strings-theory-only .strings-theory-subtitle{display:flex;align-items:center;gap:9px;font-size:14px;line-height:1.5;font-weight:800;color:#373249;margin:19px 0 8px}\n.strings-theory-only .strings-theory-subtitle:before{content:'';width:5px;height:19px;border-radius:5px;background:linear-gradient(180deg,#9b83e5,#72c7ae)}\n.strings-theory-only .strings-theory-columns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:12px 0}\n.strings-theory-only .strings-theory-example{position:relative;min-width:0;border:1px solid #ece9f2;border-radius:14px;background:linear-gradient(180deg,#fff 0%,#fdfcff 100%);padding:14px;margin:11px 0;box-shadow:0 3px 10px rgba(46,39,70,.035)}\n.strings-theory-only .strings-theory-columns>.strings-theory-example{margin:0}\n.strings-theory-only .strings-theory-example h5{display:flex;align-items:center;gap:8px;font-size:13px;line-height:1.45;margin:0 0 9px;color:#373249;font-weight:800}\n.strings-theory-only .strings-theory-example h5:before{content:'';width:7px;height:7px;flex:0 0 7px;border-radius:50%;background:#a18be4}\n.strings-theory-only .strings-theory-example p{font-size:12px;line-height:1.65;margin:9px 0 0;color:#666176}\n.strings-theory-only .strings-code{display:block;white-space:pre;overflow:auto;max-width:100%;background:#25243a;border:1px solid #393750;border-radius:12px;padding:14px 15px;font:12px/1.7 ui-monospace,SFMono-Regular,Consolas,monospace;color:#f4f1ff;margin:10px 0;box-shadow:inset 0 1px 0 rgba(255,255,255,.035),0 4px 10px rgba(28,26,48,.09)}\n.strings-theory-only .strings-code:before{content:'';display:block;width:27px;height:4px;border-radius:5px;background:linear-gradient(90deg,#c1a8ff 0 33%,#83d8b8 33% 66%,#ffc28f 66%);margin:0 0 10px}\n.strings-theory-only .strings-theory-note{padding:13px 15px;border:1px solid #f3e5c7;border-left:4px solid #e7b66c;border-radius:12px;background:linear-gradient(110deg,#fff8eb,#fffdf7);margin:14px 0;font-size:12px;line-height:1.75;color:#66553c}\n.strings-theory-only .strings-theory-note strong{color:#8b6329}\n.strings-theory-only .strings-theory-syntax{border-color:#e4dcfb;border-left-color:#9479dc;background:linear-gradient(110deg,#f5f0ff,#fcfaff);color:#51466e;font-size:13px}\n.strings-theory-only .strings-theory-syntax strong{color:#7258bd}\n.strings-theory-only .strings-theory-method-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:13px 0 16px}\n.strings-theory-only .strings-theory-method{border:1px solid #e8e4f1;border-radius:13px;padding:12px 11px;background:linear-gradient(145deg,#fff,#faf8ff);min-width:0;box-shadow:0 3px 9px rgba(46,39,70,.035)}\n.strings-theory-only .strings-theory-method:nth-child(3n+2){background:linear-gradient(145deg,#fff,#f4fbf7);border-color:#e0eee7}\n.strings-theory-only .strings-theory-method:nth-child(3n){background:linear-gradient(145deg,#fff,#fff8f1);border-color:#f1e7dc}\n.strings-theory-only .strings-theory-method code{display:inline-block;font-weight:800;color:#7059b4;background:#f0ebff;padding:4px 7px;border-radius:7px;font-size:12px}\n.strings-theory-only .strings-theory-method p{font-size:11px;line-height:1.55;color:#666176;margin:8px 0 0}\n.strings-theory-only .strings-theory-finish{margin-top:17px;padding:16px 17px;border:1px solid #d8eee3;border-radius:15px;background:linear-gradient(115deg,#edf9f2,#f8fcf8);font-size:13px;line-height:1.7;color:#416253}\n.strings-theory-only .strings-theory-finish strong{color:#26785d}\n@media(max-width:650px){.strings-theory-only .strings-theory-columns{grid-template-columns:1fr}.strings-theory-only .strings-theory-method-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.strings-theory-only .strings-theory-tag{display:none}.strings-theory-only .strings-theory-topic>summary{align-items:flex-start;padding:13px}.strings-theory-only .strings-theory-heading{flex:1;font-size:14px}.strings-theory-only .strings-theory-content{padding:14px}.strings-theory-only .strings-lead{padding:16px}}";
  if (!document.getElementById(style.id)) document.head.appendChild(style);

  renderNav();
})();