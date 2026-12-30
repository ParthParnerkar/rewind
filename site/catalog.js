// Starter catalogue. One title per line: Title|Year|Genre|Who's in it (or who made it)
// h = Hollywood movies (1990 on), b = Bollywood movies (2000 on), t = TV shows
window.CATALOG = {
h: `
Goodfellas|1990|Crime|Ray Liotta, Robert De Niro
Home Alone|1990|Comedy|Macaulay Culkin
Pretty Woman|1990|Romance|Julia Roberts, Richard Gere
Ghost|1990|Romance|Patrick Swayze, Demi Moore
The Silence of the Lambs|1991|Thriller|Jodie Foster, Anthony Hopkins
Terminator 2: Judgment Day|1991|Sci-Fi|Arnold Schwarzenegger, Linda Hamilton
Beauty and the Beast|1991|Animation|Paige O'Hara, Robby Benson
Reservoir Dogs|1992|Crime|Harvey Keitel, Tim Roth
Aladdin|1992|Animation|Robin Williams
A Few Good Men|1992|Drama|Tom Cruise, Jack Nicholson
Jurassic Park|1993|Sci-Fi|Sam Neill, Laura Dern
Schindler's List|1993|Drama|Liam Neeson, Ben Kingsley
Groundhog Day|1993|Comedy|Bill Murray, Andie MacDowell
Mrs. Doubtfire|1993|Comedy|Robin Williams, Sally Field
Pulp Fiction|1994|Crime|John Travolta, Uma Thurman
The Shawshank Redemption|1994|Drama|Tim Robbins, Morgan Freeman
Forrest Gump|1994|Drama|Tom Hanks, Robin Wright
The Lion King|1994|Animation|Matthew Broderick, James Earl Jones
Speed|1994|Action|Keanu Reeves, Sandra Bullock
Dumb and Dumber|1994|Comedy|Jim Carrey, Jeff Daniels
Léon: The Professional|1994|Action|Jean Reno, Natalie Portman
Toy Story|1995|Animation|Tom Hanks, Tim Allen
Se7en|1995|Thriller|Brad Pitt, Morgan Freeman
Heat|1995|Crime|Al Pacino, Robert De Niro
Braveheart|1995|Drama|Mel Gibson
The Usual Suspects|1995|Crime|Gabriel Byrne, Chazz Palminteri
Clueless|1995|Comedy|Alicia Silverstone, Paul Rudd
Before Sunrise|1995|Romance|Ethan Hawke, Julie Delpy
Casino|1995|Crime|Robert De Niro, Sharon Stone
Jumanji|1995|Fantasy|Robin Williams, Kirsten Dunst
Fargo|1996|Crime|Frances McDormand, William H. Macy
Independence Day|1996|Sci-Fi|Will Smith, Jeff Goldblum
Jerry Maguire|1996|Romance|Tom Cruise, Renée Zellweger
Mission: Impossible|1996|Action|Tom Cruise
Scream|1996|Horror|Neve Campbell, Courteney Cox
Titanic|1997|Romance|Leonardo DiCaprio, Kate Winslet
Good Will Hunting|1997|Drama|Matt Damon, Robin Williams
Men in Black|1997|Sci-Fi|Will Smith, Tommy Lee Jones
Face/Off|1997|Action|John Travolta, Nicolas Cage
The Fifth Element|1997|Sci-Fi|Bruce Willis, Milla Jovovich
Saving Private Ryan|1998|Drama|Tom Hanks, Matt Damon
The Truman Show|1998|Drama|Jim Carrey, Laura Linney
The Big Lebowski|1998|Comedy|Jeff Bridges, John Goodman
Rush Hour|1998|Action|Jackie Chan, Chris Tucker
Armageddon|1998|Sci-Fi|Bruce Willis, Ben Affleck
You've Got Mail|1998|Romance|Tom Hanks, Meg Ryan
The Matrix|1999|Sci-Fi|Keanu Reeves, Carrie-Anne Moss
Fight Club|1999|Drama|Brad Pitt, Edward Norton
The Sixth Sense|1999|Thriller|Bruce Willis, Haley Joel Osment
The Green Mile|1999|Drama|Tom Hanks, Michael Clarke Duncan
American Beauty|1999|Drama|Kevin Spacey, Annette Bening
Notting Hill|1999|Romance|Julia Roberts, Hugh Grant
10 Things I Hate About You|1999|Romance|Heath Ledger, Julia Stiles
The Mummy|1999|Action|Brendan Fraser, Rachel Weisz
American Pie|1999|Comedy|Jason Biggs
Gladiator|2000|Action|Russell Crowe, Joaquin Phoenix
Memento|2000|Thriller|Guy Pearce, Carrie-Anne Moss
Cast Away|2000|Drama|Tom Hanks
Snatch|2000|Crime|Jason Statham, Brad Pitt
American Psycho|2000|Thriller|Christian Bale
Harry Potter and the Sorcerer's Stone|2001|Fantasy|Daniel Radcliffe, Emma Watson
The Lord of the Rings: The Fellowship of the Ring|2001|Fantasy|Elijah Wood, Ian McKellen
Shrek|2001|Animation|Mike Myers, Eddie Murphy
Ocean's Eleven|2001|Crime|George Clooney, Brad Pitt
A Beautiful Mind|2001|Drama|Russell Crowe, Jennifer Connelly
The Fast and the Furious|2001|Action|Vin Diesel, Paul Walker
Monsters, Inc.|2001|Animation|John Goodman, Billy Crystal
Legally Blonde|2001|Comedy|Reese Witherspoon
Spider-Man|2002|Action|Tobey Maguire, Kirsten Dunst
Catch Me If You Can|2002|Crime|Leonardo DiCaprio, Tom Hanks
The Bourne Identity|2002|Action|Matt Damon
The Lord of the Rings: The Two Towers|2002|Fantasy|Elijah Wood, Viggo Mortensen
8 Mile|2002|Musical|Eminem
Finding Nemo|2003|Animation|Albert Brooks, Ellen DeGeneres
Pirates of the Caribbean: The Curse of the Black Pearl|2003|Fantasy|Johnny Depp, Keira Knightley
The Lord of the Rings: The Return of the King|2003|Fantasy|Elijah Wood, Viggo Mortensen
Kill Bill: Vol. 1|2003|Action|Uma Thurman, Lucy Liu
How to Lose a Guy in 10 Days|2003|Romance|Kate Hudson, Matthew McConaughey
Love Actually|2003|Romance|Hugh Grant, Emma Thompson
School of Rock|2003|Comedy|Jack Black
Eternal Sunshine of the Spotless Mind|2004|Romance|Jim Carrey, Kate Winslet
The Notebook|2004|Romance|Ryan Gosling, Rachel McAdams
Mean Girls|2004|Comedy|Lindsay Lohan, Rachel McAdams
The Incredibles|2004|Animation|Craig T. Nelson, Holly Hunter
Spider-Man 2|2004|Action|Tobey Maguire, Alfred Molina
50 First Dates|2004|Romance|Adam Sandler, Drew Barrymore
Saw|2004|Horror|Cary Elwes, Leigh Whannell
Harry Potter and the Prisoner of Azkaban|2004|Fantasy|Daniel Radcliffe, Emma Watson
Batman Begins|2005|Action|Christian Bale, Liam Neeson
Hitch|2005|Romance|Will Smith, Eva Mendes
Mr. & Mrs. Smith|2005|Action|Brad Pitt, Angelina Jolie
Wedding Crashers|2005|Comedy|Owen Wilson, Vince Vaughn
Pride & Prejudice|2005|Romance|Keira Knightley, Matthew Macfadyen
The Departed|2006|Crime|Leonardo DiCaprio, Matt Damon
The Prestige|2006|Thriller|Hugh Jackman, Christian Bale
Casino Royale|2006|Action|Daniel Craig, Eva Green
The Devil Wears Prada|2006|Comedy|Meryl Streep, Anne Hathaway
The Pursuit of Happyness|2006|Drama|Will Smith, Jaden Smith
Little Miss Sunshine|2006|Comedy|Steve Carell, Toni Collette
Cars|2006|Animation|Owen Wilson, Paul Newman
No Country for Old Men|2007|Crime|Javier Bardem, Josh Brolin
There Will Be Blood|2007|Drama|Daniel Day-Lewis, Paul Dano
Superbad|2007|Comedy|Jonah Hill, Michael Cera
Ratatouille|2007|Animation|Patton Oswalt
Transformers|2007|Action|Shia LaBeouf, Megan Fox
I Am Legend|2007|Sci-Fi|Will Smith
Zodiac|2007|Crime|Jake Gyllenhaal, Robert Downey Jr.
The Dark Knight|2008|Action|Christian Bale, Heath Ledger
Iron Man|2008|Action|Robert Downey Jr., Gwyneth Paltrow
WALL-E|2008|Animation|Ben Burtt, Elissa Knight
Slumdog Millionaire|2008|Drama|Dev Patel, Freida Pinto
Step Brothers|2008|Comedy|Will Ferrell, John C. Reilly
Mamma Mia!|2008|Musical|Meryl Streep, Amanda Seyfried
Taken|2008|Action|Liam Neeson
Twilight|2008|Romance|Kristen Stewart, Robert Pattinson
Avatar|2009|Sci-Fi|Sam Worthington, Zoe Saldaña
Inglourious Basterds|2009|Drama|Brad Pitt, Christoph Waltz
The Hangover|2009|Comedy|Bradley Cooper, Zach Galifianakis
Up|2009|Animation|Ed Asner
500 Days of Summer|2009|Romance|Joseph Gordon-Levitt, Zooey Deschanel
The Proposal|2009|Romance|Sandra Bullock, Ryan Reynolds
Inception|2010|Sci-Fi|Leonardo DiCaprio, Joseph Gordon-Levitt
The Social Network|2010|Drama|Jesse Eisenberg, Andrew Garfield
Shutter Island|2010|Thriller|Leonardo DiCaprio, Mark Ruffalo
Black Swan|2010|Thriller|Natalie Portman, Mila Kunis
Toy Story 3|2010|Animation|Tom Hanks, Tim Allen
How to Train Your Dragon|2010|Animation|Jay Baruchel
Bridesmaids|2011|Comedy|Kristen Wiig, Melissa McCarthy
Crazy, Stupid, Love|2011|Romance|Steve Carell, Ryan Gosling
Drive|2011|Crime|Ryan Gosling, Carey Mulligan
Harry Potter and the Deathly Hallows: Part 2|2011|Fantasy|Daniel Radcliffe, Emma Watson
The Help|2011|Drama|Viola Davis, Emma Stone
The Avengers|2012|Action|Robert Downey Jr., Chris Evans
The Dark Knight Rises|2012|Action|Christian Bale, Tom Hardy
Django Unchained|2012|Action|Jamie Foxx, Christoph Waltz
The Hunger Games|2012|Sci-Fi|Jennifer Lawrence, Josh Hutcherson
Skyfall|2012|Action|Daniel Craig, Judi Dench
Silver Linings Playbook|2012|Romance|Bradley Cooper, Jennifer Lawrence
Life of Pi|2012|Drama|Suraj Sharma, Irrfan Khan
21 Jump Street|2012|Comedy|Jonah Hill, Channing Tatum
The Wolf of Wall Street|2013|Crime|Leonardo DiCaprio, Margot Robbie
Gravity|2013|Sci-Fi|Sandra Bullock, George Clooney
Her|2013|Romance|Joaquin Phoenix, Scarlett Johansson
Frozen|2013|Animation|Idina Menzel, Kristen Bell
Prisoners|2013|Thriller|Hugh Jackman, Jake Gyllenhaal
The Conjuring|2013|Horror|Vera Farmiga, Patrick Wilson
About Time|2013|Romance|Domhnall Gleeson, Rachel McAdams
Now You See Me|2013|Crime|Jesse Eisenberg, Mark Ruffalo
12 Years a Slave|2013|Drama|Chiwetel Ejiofor, Lupita Nyong'o
Interstellar|2014|Sci-Fi|Matthew McConaughey, Anne Hathaway
Gone Girl|2014|Thriller|Ben Affleck, Rosamund Pike
Whiplash|2014|Drama|Miles Teller, J.K. Simmons
John Wick|2014|Action|Keanu Reeves
Guardians of the Galaxy|2014|Sci-Fi|Chris Pratt, Zoe Saldaña
The Grand Budapest Hotel|2014|Comedy|Ralph Fiennes, Tony Revolori
Nightcrawler|2014|Thriller|Jake Gyllenhaal
Big Hero 6|2014|Animation|Ryan Potter, Scott Adsit
Edge of Tomorrow|2014|Sci-Fi|Tom Cruise, Emily Blunt
Mad Max: Fury Road|2015|Action|Tom Hardy, Charlize Theron
Inside Out|2015|Animation|Amy Poehler
The Martian|2015|Sci-Fi|Matt Damon
The Big Short|2015|Drama|Christian Bale, Steve Carell
Star Wars: The Force Awakens|2015|Sci-Fi|Daisy Ridley, John Boyega
Spotlight|2015|Drama|Mark Ruffalo, Michael Keaton
The Intern|2015|Comedy|Robert De Niro, Anne Hathaway
Ex Machina|2015|Sci-Fi|Alicia Vikander, Domhnall Gleeson
La La Land|2016|Musical|Ryan Gosling, Emma Stone
Deadpool|2016|Action|Ryan Reynolds
Arrival|2016|Sci-Fi|Amy Adams, Jeremy Renner
Zootopia|2016|Animation|Ginnifer Goodwin, Jason Bateman
Moana|2016|Animation|Auli'i Cravalho, Dwayne Johnson
Moonlight|2016|Drama|Mahershala Ali, Trevante Rhodes
Get Out|2017|Horror|Daniel Kaluuya, Allison Williams
Coco|2017|Animation|Anthony Gonzalez, Gael García Bernal
Dunkirk|2017|Drama|Fionn Whitehead, Harry Styles
Baby Driver|2017|Action|Ansel Elgort, Lily James
Logan|2017|Action|Hugh Jackman, Dafne Keen
Blade Runner 2049|2017|Sci-Fi|Ryan Gosling, Harrison Ford
It|2017|Horror|Bill Skarsgård, Jaeden Martell
The Greatest Showman|2017|Musical|Hugh Jackman, Zac Efron
Lady Bird|2017|Comedy|Saoirse Ronan, Laurie Metcalf
Thor: Ragnarok|2017|Action|Chris Hemsworth, Tessa Thompson
Black Panther|2018|Action|Chadwick Boseman, Michael B. Jordan
Avengers: Infinity War|2018|Action|Robert Downey Jr., Josh Brolin
A Quiet Place|2018|Horror|Emily Blunt, John Krasinski
Spider-Man: Into the Spider-Verse|2018|Animation|Shameik Moore, Hailee Steinfeld
A Star Is Born|2018|Musical|Lady Gaga, Bradley Cooper
Bohemian Rhapsody|2018|Musical|Rami Malek
Crazy Rich Asians|2018|Romance|Constance Wu, Henry Golding
Hereditary|2018|Horror|Toni Collette, Alex Wolff
Avengers: Endgame|2019|Action|Robert Downey Jr., Chris Evans
Joker|2019|Drama|Joaquin Phoenix
Knives Out|2019|Crime|Daniel Craig, Ana de Armas
Once Upon a Time in Hollywood|2019|Drama|Leonardo DiCaprio, Brad Pitt
Marriage Story|2019|Drama|Scarlett Johansson, Adam Driver
Little Women|2019|Romance|Saoirse Ronan, Florence Pugh
Ford v Ferrari|2019|Drama|Matt Damon, Christian Bale
1917|2019|Drama|George MacKay, Dean-Charles Chapman
Tenet|2020|Sci-Fi|John David Washington, Robert Pattinson
Soul|2020|Animation|Jamie Foxx, Tina Fey
Palm Springs|2020|Romance|Andy Samberg, Cristin Milioti
Dune|2021|Sci-Fi|Timothée Chalamet, Zendaya
Spider-Man: No Way Home|2021|Action|Tom Holland, Zendaya
Encanto|2021|Animation|Stephanie Beatriz
Don't Look Up|2021|Comedy|Leonardo DiCaprio, Jennifer Lawrence
Top Gun: Maverick|2022|Action|Tom Cruise, Miles Teller
Everything Everywhere All at Once|2022|Sci-Fi|Michelle Yeoh, Ke Huy Quan
The Batman|2022|Action|Robert Pattinson, Zoë Kravitz
Avatar: The Way of Water|2022|Sci-Fi|Sam Worthington, Zoe Saldaña
Glass Onion|2022|Crime|Daniel Craig, Janelle Monáe
Elvis|2022|Musical|Austin Butler, Tom Hanks
Smile|2022|Horror|Sosie Bacon
Oppenheimer|2023|Drama|Cillian Murphy, Emily Blunt
Barbie|2023|Comedy|Margot Robbie, Ryan Gosling
Spider-Man: Across the Spider-Verse|2023|Animation|Shameik Moore, Hailee Steinfeld
Killers of the Flower Moon|2023|Crime|Leonardo DiCaprio, Lily Gladstone
Poor Things|2023|Fantasy|Emma Stone, Mark Ruffalo
John Wick: Chapter 4|2023|Action|Keanu Reeves, Donnie Yen
The Holdovers|2023|Comedy|Paul Giamatti
Anyone but You|2023|Romance|Sydney Sweeney, Glen Powell
Saltburn|2023|Thriller|Barry Keoghan, Jacob Elordi
Dune: Part Two|2024|Sci-Fi|Timothée Chalamet, Zendaya
Inside Out 2|2024|Animation|Amy Poehler, Maya Hawke
Deadpool & Wolverine|2024|Action|Ryan Reynolds, Hugh Jackman
Wicked|2024|Musical|Cynthia Erivo, Ariana Grande
Challengers|2024|Drama|Zendaya, Josh O'Connor
The Wild Robot|2024|Animation|Lupita Nyong'o, Pedro Pascal
Gladiator II|2024|Action|Paul Mescal, Denzel Washington
The Substance|2024|Horror|Demi Moore, Margaret Qualley
Conclave|2024|Thriller|Ralph Fiennes, Stanley Tucci
Anora|2024|Drama|Mikey Madison
Sinners|2025|Horror|Michael B. Jordan
F1|2025|Drama|Brad Pitt, Damson Idris
Superman|2025|Action|David Corenswet, Rachel Brosnahan
One Battle After Another|2025|Action|Leonardo DiCaprio, Teyana Taylor
Weapons|2025|Horror|Julia Garner, Josh Brolin
Wicked: For Good|2025|Musical|Cynthia Erivo, Ariana Grande
Zootopia 2|2025|Animation|Ginnifer Goodwin, Jason Bateman
Avatar: Fire and Ash|2025|Sci-Fi|Sam Worthington, Zoe Saldaña
KPop Demon Hunters|2025|Animation|Arden Cho
Mission: Impossible – The Final Reckoning|2025|Action|Tom Cruise
Spider-Man: Brand New Day|2026|Action|Tom Holland, Zendaya
The Odyssey|2026|Fantasy|Matt Damon, Tom Holland
Avengers: Doomsday|2026|Action|Robert Downey Jr.
Toy Story 5|2026|Animation|Tom Hanks, Tim Allen
Michael|2026|Musical|Jaafar Jackson
The Super Mario Galaxy Movie|2026|Animation|Chris Pratt, Anya Taylor-Joy
The Devil Wears Prada 2|2026|Comedy|Meryl Streep, Anne Hathaway
Project Hail Mary|2026|Sci-Fi|Ryan Gosling
The Hunger Games: Sunrise on the Reaping|2026|Sci-Fi|Joseph Zada
Dune: Part Three|2026|Sci-Fi|Timothée Chalamet, Zendaya
The Mandalorian and Grogu|2026|Sci-Fi|Pedro Pascal
Wuthering Heights|2026|Romance|Margot Robbie, Jacob Elordi
Scream 7|2026|Horror|Neve Campbell, Courteney Cox
Disclosure Day|2026|Sci-Fi|Emily Blunt, Josh O'Connor
`,
b: `
Kaho Naa... Pyaar Hai|2000|Romance|Hrithik Roshan, Ameesha Patel
Hera Pheri|2000|Comedy|Akshay Kumar, Suniel Shetty, Paresh Rawal
Mohabbatein|2000|Romance|Amitabh Bachchan, Shah Rukh Khan
Lagaan|2001|Drama|Aamir Khan, Gracy Singh
Dil Chahta Hai|2001|Drama|Aamir Khan, Saif Ali Khan, Akshaye Khanna
Kabhi Khushi Kabhie Gham|2001|Drama|Shah Rukh Khan, Kajol, Amitabh Bachchan
Gadar: Ek Prem Katha|2001|Action|Sunny Deol, Ameesha Patel
Nayak|2001|Drama|Anil Kapoor, Rani Mukerji
Devdas|2002|Romance|Shah Rukh Khan, Aishwarya Rai, Madhuri Dixit
Company|2002|Crime|Ajay Devgn, Vivek Oberoi
Raaz|2002|Horror|Bipasha Basu, Dino Morea
Munna Bhai M.B.B.S.|2003|Comedy|Sanjay Dutt, Arshad Warsi
Kal Ho Naa Ho|2003|Romance|Shah Rukh Khan, Preity Zinta, Saif Ali Khan
Koi... Mil Gaya|2003|Sci-Fi|Hrithik Roshan, Preity Zinta
Baghban|2003|Drama|Amitabh Bachchan, Hema Malini
Tere Naam|2003|Romance|Salman Khan, Bhumika Chawla
Swades|2004|Drama|Shah Rukh Khan, Gayatri Joshi
Main Hoon Na|2004|Action|Shah Rukh Khan, Sushmita Sen
Veer-Zaara|2004|Romance|Shah Rukh Khan, Preity Zinta
Dhoom|2004|Action|John Abraham, Abhishek Bachchan
Hum Tum|2004|Romance|Saif Ali Khan, Rani Mukerji
Mujhse Shaadi Karogi|2004|Comedy|Salman Khan, Akshay Kumar, Priyanka Chopra
Black|2005|Drama|Amitabh Bachchan, Rani Mukerji
Bunty Aur Babli|2005|Comedy|Abhishek Bachchan, Rani Mukerji
Parineeta|2005|Romance|Vidya Balan, Saif Ali Khan
Garam Masala|2005|Comedy|Akshay Kumar, John Abraham
Rang De Basanti|2006|Drama|Aamir Khan, Siddharth, Soha Ali Khan
Lage Raho Munna Bhai|2006|Comedy|Sanjay Dutt, Arshad Warsi
Omkara|2006|Crime|Ajay Devgn, Saif Ali Khan, Kareena Kapoor
Dhoom 2|2006|Action|Hrithik Roshan, Aishwarya Rai
Don|2006|Action|Shah Rukh Khan, Priyanka Chopra
Phir Hera Pheri|2006|Comedy|Akshay Kumar, Suniel Shetty, Paresh Rawal
Krrish|2006|Action|Hrithik Roshan, Priyanka Chopra
Golmaal|2006|Comedy|Ajay Devgn, Arshad Warsi
Vivah|2006|Romance|Shahid Kapoor, Amrita Rao
Chak De! India|2007|Drama|Shah Rukh Khan
Jab We Met|2007|Romance|Kareena Kapoor, Shahid Kapoor
Taare Zameen Par|2007|Drama|Darsheel Safary, Aamir Khan
Om Shanti Om|2007|Musical|Shah Rukh Khan, Deepika Padukone
Bhool Bhulaiyaa|2007|Comedy|Akshay Kumar, Vidya Balan
Welcome|2007|Comedy|Akshay Kumar, Nana Patekar, Anil Kapoor
Partner|2007|Comedy|Salman Khan, Govinda
Guru|2007|Drama|Abhishek Bachchan, Aishwarya Rai
Life in a... Metro|2007|Drama|Irrfan Khan, Konkona Sen Sharma
Jodhaa Akbar|2008|Romance|Hrithik Roshan, Aishwarya Rai
Ghajini|2008|Action|Aamir Khan, Asin
A Wednesday!|2008|Thriller|Naseeruddin Shah, Anupam Kher
Rock On!!|2008|Musical|Farhan Akhtar, Arjun Rampal
Jaane Tu... Ya Jaane Na|2008|Romance|Imran Khan, Genelia D'Souza
Rab Ne Bana Di Jodi|2008|Romance|Shah Rukh Khan, Anushka Sharma
Oye Lucky! Lucky Oye!|2008|Comedy|Abhay Deol, Paresh Rawal
3 Idiots|2009|Comedy|Aamir Khan, R. Madhavan, Sharman Joshi
Dev.D|2009|Drama|Abhay Deol, Kalki Koechlin
Love Aaj Kal|2009|Romance|Saif Ali Khan, Deepika Padukone
Wake Up Sid|2009|Romance|Ranbir Kapoor, Konkona Sen Sharma
Kaminey|2009|Crime|Shahid Kapoor, Priyanka Chopra
Ajab Prem Ki Ghazab Kahani|2009|Romance|Ranbir Kapoor, Katrina Kaif
Wanted|2009|Action|Salman Khan, Ayesha Takia
Dabangg|2010|Action|Salman Khan, Sonakshi Sinha
Udaan|2010|Drama|Rajat Barmecha, Ronit Roy
Band Baaja Baaraat|2010|Romance|Ranveer Singh, Anushka Sharma
My Name Is Khan|2010|Drama|Shah Rukh Khan, Kajol
Once Upon a Time in Mumbaai|2010|Crime|Ajay Devgn, Emraan Hashmi
Raajneeti|2010|Drama|Ranbir Kapoor, Ajay Devgn
Zindagi Na Milegi Dobara|2011|Drama|Hrithik Roshan, Farhan Akhtar, Abhay Deol
Rockstar|2011|Musical|Ranbir Kapoor, Nargis Fakhri
Delhi Belly|2011|Comedy|Imran Khan, Vir Das
Singham|2011|Action|Ajay Devgn, Prakash Raj
Ready|2011|Comedy|Salman Khan, Asin
The Dirty Picture|2011|Drama|Vidya Balan, Emraan Hashmi
Don 2|2011|Action|Shah Rukh Khan, Priyanka Chopra
Bodyguard|2011|Action|Salman Khan, Kareena Kapoor
Gangs of Wasseypur|2012|Crime|Manoj Bajpayee, Nawazuddin Siddiqui
Barfi!|2012|Romance|Ranbir Kapoor, Priyanka Chopra
Kahaani|2012|Thriller|Vidya Balan, Nawazuddin Siddiqui
English Vinglish|2012|Drama|Sridevi
Vicky Donor|2012|Comedy|Ayushmann Khurrana, Yami Gautam
Paan Singh Tomar|2012|Drama|Irrfan Khan
Ek Tha Tiger|2012|Action|Salman Khan, Katrina Kaif
Cocktail|2012|Romance|Saif Ali Khan, Deepika Padukone
Agneepath|2012|Action|Hrithik Roshan, Sanjay Dutt
OMG: Oh My God!|2012|Comedy|Paresh Rawal, Akshay Kumar
Jab Tak Hai Jaan|2012|Romance|Shah Rukh Khan, Katrina Kaif
Student of the Year|2012|Romance|Alia Bhatt, Varun Dhawan, Sidharth Malhotra
Yeh Jawaani Hai Deewani|2013|Romance|Ranbir Kapoor, Deepika Padukone
Chennai Express|2013|Comedy|Shah Rukh Khan, Deepika Padukone
Bhaag Milkha Bhaag|2013|Drama|Farhan Akhtar
The Lunchbox|2013|Romance|Irrfan Khan, Nimrat Kaur
Aashiqui 2|2013|Musical|Aditya Roy Kapur, Shraddha Kapoor
Goliyon Ki Raasleela Ram-Leela|2013|Romance|Ranveer Singh, Deepika Padukone
Raanjhanaa|2013|Romance|Dhanush, Sonam Kapoor
Special 26|2013|Crime|Akshay Kumar, Manoj Bajpayee
Kai Po Che!|2013|Drama|Sushant Singh Rajput, Rajkummar Rao
Queen|2014|Comedy|Kangana Ranaut, Rajkummar Rao
Haider|2014|Drama|Shahid Kapoor, Tabu
PK|2014|Comedy|Aamir Khan, Anushka Sharma
Highway|2014|Drama|Alia Bhatt, Randeep Hooda
2 States|2014|Romance|Alia Bhatt, Arjun Kapoor
Ek Villain|2014|Thriller|Sidharth Malhotra, Shraddha Kapoor
Humpty Sharma Ki Dulhania|2014|Romance|Varun Dhawan, Alia Bhatt
Kick|2014|Action|Salman Khan, Jacqueline Fernandez
Mary Kom|2014|Drama|Priyanka Chopra
Bajrangi Bhaijaan|2015|Drama|Salman Khan, Harshaali Malhotra
Piku|2015|Comedy|Deepika Padukone, Amitabh Bachchan, Irrfan Khan
Drishyam|2015|Thriller|Ajay Devgn, Tabu
Bajirao Mastani|2015|Romance|Ranveer Singh, Deepika Padukone
Tamasha|2015|Romance|Ranbir Kapoor, Deepika Padukone
Dil Dhadakne Do|2015|Drama|Ranveer Singh, Priyanka Chopra, Anil Kapoor
Tanu Weds Manu Returns|2015|Comedy|Kangana Ranaut, R. Madhavan
Masaan|2015|Drama|Vicky Kaushal, Richa Chadha
Talvar|2015|Thriller|Irrfan Khan, Konkona Sen Sharma
Baby|2015|Action|Akshay Kumar
Dum Laga Ke Haisha|2015|Romance|Ayushmann Khurrana, Bhumi Pednekar
Dangal|2016|Drama|Aamir Khan, Fatima Sana Shaikh
Kapoor & Sons|2016|Drama|Sidharth Malhotra, Fawad Khan, Alia Bhatt
Pink|2016|Thriller|Amitabh Bachchan, Taapsee Pannu
Airlift|2016|Thriller|Akshay Kumar, Nimrat Kaur
Neerja|2016|Drama|Sonam Kapoor
Udta Punjab|2016|Crime|Shahid Kapoor, Alia Bhatt
Dear Zindagi|2016|Drama|Alia Bhatt, Shah Rukh Khan
Ae Dil Hai Mushkil|2016|Romance|Ranbir Kapoor, Anushka Sharma
Sultan|2016|Action|Salman Khan, Anushka Sharma
M.S. Dhoni: The Untold Story|2016|Drama|Sushant Singh Rajput
Newton|2017|Comedy|Rajkummar Rao, Pankaj Tripathi
Bareilly Ki Barfi|2017|Comedy|Rajkummar Rao, Kriti Sanon, Ayushmann Khurrana
Hindi Medium|2017|Comedy|Irrfan Khan, Saba Qamar
Tiger Zinda Hai|2017|Action|Salman Khan, Katrina Kaif
Badrinath Ki Dulhania|2017|Romance|Varun Dhawan, Alia Bhatt
Secret Superstar|2017|Musical|Zaira Wasim, Aamir Khan
Andhadhun|2018|Thriller|Ayushmann Khurrana, Tabu
Stree|2018|Horror|Rajkummar Rao, Shraddha Kapoor
Raazi|2018|Thriller|Alia Bhatt, Vicky Kaushal
Padmaavat|2018|Drama|Deepika Padukone, Ranveer Singh
Sanju|2018|Drama|Ranbir Kapoor, Vicky Kaushal
Badhaai Ho|2018|Comedy|Ayushmann Khurrana, Neena Gupta
Tumbbad|2018|Horror|Sohum Shah
Sonu Ke Titu Ki Sweety|2018|Comedy|Kartik Aaryan, Nushrratt Bharuccha
Simmba|2018|Action|Ranveer Singh, Sara Ali Khan
October|2018|Romance|Varun Dhawan, Banita Sandhu
Gully Boy|2019|Musical|Ranveer Singh, Alia Bhatt
Uri: The Surgical Strike|2019|Action|Vicky Kaushal
Kabir Singh|2019|Romance|Shahid Kapoor, Kiara Advani
Chhichhore|2019|Comedy|Sushant Singh Rajput, Shraddha Kapoor
War|2019|Action|Hrithik Roshan, Tiger Shroff
Article 15|2019|Crime|Ayushmann Khurrana
Super 30|2019|Drama|Hrithik Roshan
Good Newwz|2019|Comedy|Akshay Kumar, Kareena Kapoor, Diljit Dosanjh
Kesari|2019|Action|Akshay Kumar, Parineeti Chopra
Ludo|2020|Comedy|Abhishek Bachchan, Rajkummar Rao, Pankaj Tripathi
Thappad|2020|Drama|Taapsee Pannu
Tanhaji: The Unsung Warrior|2020|Action|Ajay Devgn, Saif Ali Khan
Dil Bechara|2020|Romance|Sushant Singh Rajput, Sanjana Sanghi
Gunjan Saxena: The Kargil Girl|2020|Drama|Janhvi Kapoor, Pankaj Tripathi
Shershaah|2021|Action|Sidharth Malhotra, Kiara Advani
Sardar Udham|2021|Drama|Vicky Kaushal
Mimi|2021|Comedy|Kriti Sanon, Pankaj Tripathi
83|2021|Drama|Ranveer Singh
Sooryavanshi|2021|Action|Akshay Kumar, Katrina Kaif
Gangubai Kathiawadi|2022|Drama|Alia Bhatt
Brahmastra: Part One – Shiva|2022|Fantasy|Ranbir Kapoor, Alia Bhatt
Bhool Bhulaiyaa 2|2022|Comedy|Kartik Aaryan, Tabu, Kiara Advani
Drishyam 2|2022|Thriller|Ajay Devgn, Tabu, Akshaye Khanna
Darlings|2022|Comedy|Alia Bhatt, Shefali Shah, Vijay Varma
Pathaan|2023|Action|Shah Rukh Khan, Deepika Padukone
Jawan|2023|Action|Shah Rukh Khan, Nayanthara
Animal|2023|Action|Ranbir Kapoor, Rashmika Mandanna
12th Fail|2023|Drama|Vikrant Massey, Medha Shankr
Rocky Aur Rani Kii Prem Kahaani|2023|Romance|Ranveer Singh, Alia Bhatt
Gadar 2|2023|Action|Sunny Deol, Ameesha Patel
Dunki|2023|Comedy|Shah Rukh Khan, Taapsee Pannu
Tu Jhoothi Main Makkaar|2023|Romance|Ranbir Kapoor, Shraddha Kapoor
Kho Gaye Hum Kahan|2023|Drama|Ananya Panday, Siddhant Chaturvedi
Sam Bahadur|2023|Drama|Vicky Kaushal
Stree 2|2024|Horror|Shraddha Kapoor, Rajkummar Rao
Laapataa Ladies|2024|Comedy|Nitanshi Goel, Pratibha Ranta
Fighter|2024|Action|Hrithik Roshan, Deepika Padukone
Shaitaan|2024|Horror|Ajay Devgn, R. Madhavan
Bhool Bhulaiyaa 3|2024|Comedy|Kartik Aaryan, Vidya Balan
Kill|2024|Action|Lakshya, Raghav Juyal
Munjya|2024|Horror|Sharvari, Abhay Verma
Amar Singh Chamkila|2024|Musical|Diljit Dosanjh, Parineeti Chopra
Crew|2024|Comedy|Tabu, Kareena Kapoor, Kriti Sanon
Chandu Champion|2024|Drama|Kartik Aaryan
Chhaava|2025|Action|Vicky Kaushal, Rashmika Mandanna
Saiyaara|2025|Romance|Ahaan Panday, Aneet Padda
Dhurandhar|2025|Action|Ranveer Singh, Akshaye Khanna
Sitaare Zameen Par|2025|Comedy|Aamir Khan, Genelia Deshmukh
War 2|2025|Action|Hrithik Roshan, N. T. Rama Rao Jr.
Homebound|2025|Drama|Ishaan Khatter, Vishal Jethwa
Dhurandhar: The Revenge|2026|Action|Ranveer Singh, R. Madhavan
Ramayana: Part 1|2026|Fantasy|Ranbir Kapoor, Sai Pallavi, Yash
Drishyam: The Conclusion|2026|Thriller|Ajay Devgn, Tabu
Border 2|2026|Action|Sunny Deol, Varun Dhawan, Diljit Dosanjh
Mirzapur: The Movie|2026|Crime|Pankaj Tripathi, Ali Fazal
Bhooth Bangla|2026|Comedy|Akshay Kumar
`,
t: `
Friends|1994|Comedy|Jennifer Aniston, Matthew Perry
Seinfeld|1989|Comedy|Jerry Seinfeld, Julia Louis-Dreyfus
The Simpsons|1989|Animation|Dan Castellaneta
The Fresh Prince of Bel-Air|1990|Comedy|Will Smith
The X-Files|1993|Sci-Fi|David Duchovny, Gillian Anderson
Sex and the City|1998|Romance|Sarah Jessica Parker
The Sopranos|1999|Crime|James Gandolfini, Edie Falco
Gilmore Girls|2000|Drama|Lauren Graham, Alexis Bledel
Band of Brothers|2001|Drama|Damian Lewis
Scrubs|2001|Comedy|Zach Braff, Donald Faison
24|2001|Action|Kiefer Sutherland
The Wire|2002|Crime|Dominic West, Idris Elba
Lost|2004|Sci-Fi|Matthew Fox, Evangeline Lilly
House|2004|Drama|Hugh Laurie
Desperate Housewives|2004|Drama|Teri Hatcher, Felicity Huffman
The Office (US)|2005|Comedy|Steve Carell, Rainn Wilson
How I Met Your Mother|2005|Comedy|Josh Radnor, Neil Patrick Harris
Grey's Anatomy|2005|Drama|Ellen Pompeo
Prison Break|2005|Thriller|Wentworth Miller, Dominic Purcell
Avatar: The Last Airbender|2005|Animation|Zach Tyler Eisen
Supernatural|2005|Fantasy|Jensen Ackles, Jared Padalecki
It's Always Sunny in Philadelphia|2005|Comedy|Charlie Day, Danny DeVito
Dexter|2006|Crime|Michael C. Hall
30 Rock|2006|Comedy|Tina Fey, Alec Baldwin
Death Note|2006|Animation|Mamoru Miyano
The Big Bang Theory|2007|Comedy|Jim Parsons, Kaley Cuoco
Mad Men|2007|Drama|Jon Hamm, Elisabeth Moss
Gossip Girl|2007|Drama|Blake Lively, Leighton Meester
Breaking Bad|2008|Crime|Bryan Cranston, Aaron Paul
Taarak Mehta Ka Ooltah Chashmah|2008|Comedy|Dilip Joshi
Modern Family|2009|Comedy|Ed O'Neill, Sofía Vergara
Parks and Recreation|2009|Comedy|Amy Poehler, Nick Offerman
Community|2009|Comedy|Joel McHale, Donald Glover
The Vampire Diaries|2009|Fantasy|Nina Dobrev, Ian Somerhalder
Sherlock|2010|Crime|Benedict Cumberbatch, Martin Freeman
The Walking Dead|2010|Horror|Andrew Lincoln, Norman Reedus
Downton Abbey|2010|Drama|Hugh Bonneville, Maggie Smith
Game of Thrones|2011|Fantasy|Emilia Clarke, Kit Harington
Suits|2011|Drama|Gabriel Macht, Patrick J. Adams
Black Mirror|2011|Sci-Fi|Created by Charlie Brooker
New Girl|2011|Comedy|Zooey Deschanel, Jake Johnson
Homeland|2011|Thriller|Claire Danes, Damian Lewis
Brooklyn Nine-Nine|2013|Comedy|Andy Samberg, Andre Braugher
Peaky Blinders|2013|Crime|Cillian Murphy
House of Cards|2013|Drama|Kevin Spacey, Robin Wright
Orange Is the New Black|2013|Drama|Taylor Schilling
Rick and Morty|2013|Animation|Created by Dan Harmon, Justin Roiland
Attack on Titan|2013|Animation|Yuki Kaji
The Blacklist|2013|Crime|James Spader, Megan Boone
True Detective|2014|Crime|Matthew McConaughey, Woody Harrelson
Fargo|2014|Crime|Billy Bob Thornton, Martin Freeman
Silicon Valley|2014|Comedy|Thomas Middleditch, Kumail Nanjiani
Bojack Horseman|2014|Animation|Will Arnett
How to Get Away with Murder|2014|Thriller|Viola Davis
Better Call Saul|2015|Crime|Bob Odenkirk, Rhea Seehorn
Narcos|2015|Crime|Wagner Moura, Pedro Pascal
Mr. Robot|2015|Thriller|Rami Malek
Schitt's Creek|2015|Comedy|Catherine O'Hara, Eugene Levy
Daredevil|2015|Action|Charlie Cox
Master of None|2015|Comedy|Aziz Ansari
TVF Pitchers|2015|Comedy|Naveen Kasturia, Arunabh Kumar
Stranger Things|2016|Sci-Fi|Millie Bobby Brown, David Harbour
The Crown|2016|Drama|Claire Foy, Olivia Colman
Westworld|2016|Sci-Fi|Evan Rachel Wood, Thandiwe Newton
This Is Us|2016|Drama|Milo Ventimiglia, Mandy Moore
Fleabag|2016|Comedy|Phoebe Waller-Bridge
The Good Place|2016|Comedy|Kristen Bell, Ted Danson
Atlanta|2016|Comedy|Donald Glover
Lucifer|2016|Fantasy|Tom Ellis
Money Heist|2017|Crime|Álvaro Morte, Úrsula Corberó
Dark|2017|Sci-Fi|Louis Hofmann
Ozark|2017|Crime|Jason Bateman, Laura Linney
The Handmaid's Tale|2017|Drama|Elisabeth Moss
Big Little Lies|2017|Drama|Reese Witherspoon, Nicole Kidman
Mindhunter|2017|Crime|Jonathan Groff, Holt McCallany
Young Sheldon|2017|Comedy|Iain Armitage
The Marvelous Mrs. Maisel|2017|Comedy|Rachel Brosnahan
Succession|2018|Drama|Brian Cox, Jeremy Strong
Killing Eve|2018|Thriller|Sandra Oh, Jodie Comer
You|2018|Thriller|Penn Badgley
Yellowstone|2018|Drama|Kevin Costner
The Haunting of Hill House|2018|Horror|Michiel Huisman, Carla Gugino
Sacred Games|2018|Crime|Saif Ali Khan, Nawazuddin Siddiqui
Mirzapur|2018|Crime|Pankaj Tripathi, Ali Fazal
Chernobyl|2019|Drama|Jared Harris, Stellan Skarsgård
The Boys|2019|Action|Karl Urban, Antony Starr
Euphoria|2019|Drama|Zendaya
The Witcher|2019|Fantasy|Henry Cavill
The Mandalorian|2019|Sci-Fi|Pedro Pascal
Watchmen|2019|Sci-Fi|Regina King
Sex Education|2019|Comedy|Asa Butterfield, Gillian Anderson
The Morning Show|2019|Drama|Jennifer Aniston, Reese Witherspoon
The Family Man|2019|Action|Manoj Bajpayee, Priyamani
Made in Heaven|2019|Drama|Sobhita Dhulipala, Arjun Mathur
Delhi Crime|2019|Crime|Shefali Shah
Kota Factory|2019|Drama|Jitendra Kumar, Mayur More
The Queen's Gambit|2020|Drama|Anya Taylor-Joy
Ted Lasso|2020|Comedy|Jason Sudeikis
Bridgerton|2020|Romance|Phoebe Dynevor, Regé-Jean Page
Normal People|2020|Romance|Paul Mescal, Daisy Edgar-Jones
Emily in Paris|2020|Romance|Lily Collins
Jujutsu Kaisen|2020|Animation|Junya Enoki
Scam 1992|2020|Drama|Pratik Gandhi
Panchayat|2020|Comedy|Jitendra Kumar, Neena Gupta
Paatal Lok|2020|Crime|Jaideep Ahlawat
Special Ops|2020|Action|Kay Kay Menon
Aarya|2020|Crime|Sushmita Sen
Squid Game|2021|Thriller|Lee Jung-jae
Only Murders in the Building|2021|Comedy|Steve Martin, Martin Short, Selena Gomez
The White Lotus|2021|Drama|Created by Mike White
Mare of Easttown|2021|Crime|Kate Winslet
Arcane|2021|Animation|Hailee Steinfeld, Ella Purnell
Loki|2021|Sci-Fi|Tom Hiddleston
WandaVision|2021|Sci-Fi|Elizabeth Olsen, Paul Bettany
Hacks|2021|Comedy|Jean Smart, Hannah Einbinder
Maid|2021|Drama|Margaret Qualley
Aspirants|2021|Drama|Naveen Kasturia
Severance|2022|Sci-Fi|Adam Scott, Britt Lower
The Bear|2022|Drama|Jeremy Allen White, Ayo Edebiri
House of the Dragon|2022|Fantasy|Emma D'Arcy, Matt Smith
Wednesday|2022|Fantasy|Jenna Ortega
Abbott Elementary|2021|Comedy|Quinta Brunson
Slow Horses|2022|Thriller|Gary Oldman
Andor|2022|Sci-Fi|Diego Luna
Heartstopper|2022|Romance|Kit Connor, Joe Locke
Reacher|2022|Action|Alan Ritchson
Rocket Boys|2022|Drama|Jim Sarbh, Ishwak Singh
The Last of Us|2023|Horror|Pedro Pascal, Bella Ramsey
Beef|2023|Drama|Ali Wong, Steven Yeun
The Diplomat|2023|Thriller|Keri Russell
Shrinking|2023|Comedy|Jason Segel, Harrison Ford
The Night Agent|2023|Thriller|Gabriel Basso
One Piece|2023|Fantasy|Iñaki Godoy
Farzi|2023|Crime|Shahid Kapoor, Vijay Sethupathi
Kohrra|2023|Crime|Suvinder Vicky, Barun Sobti
The Railway Men|2023|Drama|R. Madhavan, Kay Kay Menon
Shōgun|2024|Drama|Hiroyuki Sanada, Anna Sawai
Baby Reindeer|2024|Drama|Richard Gadd
Fallout|2024|Sci-Fi|Ella Purnell, Walton Goggins
Nobody Wants This|2024|Romance|Kristen Bell, Adam Brody
The Penguin|2024|Crime|Colin Farrell, Cristin Milioti
Heeramandi|2024|Drama|Manisha Koirala, Sonakshi Sinha
Adolescence|2025|Drama|Stephen Graham, Owen Cooper
The Pitt|2025|Drama|Noah Wyle
The Studio|2025|Comedy|Seth Rogen
Pluribus|2025|Sci-Fi|Rhea Seehorn
Paradise|2025|Thriller|Sterling K. Brown
Dept. Q|2025|Crime|Matthew Goode
Black Warrant|2025|Crime|Zahan Kapoor
The Ba***ds of Bollywood|2025|Comedy|Lakshya, Bobby Deol
Widow's Bay|2026|Horror|Kate O'Flynn
A Knight of the Seven Kingdoms|2026|Fantasy|Peter Claffey, Dexter Sol Ansell
Lanterns|2026|Sci-Fi|Kyle Chandler, Aaron Pierre
The Testaments|2026|Drama|Chase Infiniti, Ann Dowd
Margo's Got Money Troubles|2026|Comedy|Elle Fanning, Michelle Pfeiffer
`};
