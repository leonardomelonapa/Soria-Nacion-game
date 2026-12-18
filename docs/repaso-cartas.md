# Repaso de cartas, una a una

Generado desde `public/js/data/` el 2026-12-18. Criterios:

1. **Voz alta:** la carta se lee en voz alta y la ve toda la mesa. Lo que estropea el reto si se sabe antes va en *letra pequeña* (`x2`), que la app enseña al terminar.
2. **Quién actúa:** siempre quien cae. En la trampa de otro partido provoca quien lo encabeza; en la tuya, el siguiente jugador.
3. **Castigo:** quien falla una prueba nunca se va sin consecuencias: como mínimo 3 tragos (un hidalgo). Lo vigila un test.
4. **Coherencia:** el texto, los botones y el castigo dicen lo mismo.

Las cartas marcadas con ✏️ han cambiado; el resto se ha revisado y se queda como estaba.

## Tablero

### 1. Plaza Mayor de Soria

- **Se lee:** Arranca la campaña para independizar Soria de Valladolid. Brindis general mirando a los ojos al de enfrente y jurando odio eterno a Valladolid.
- «Brindis hecho» → todos beben 1

### ✏️ 2. El Anotop At

- **Se lee:** La mesa elige una frase y la repites tres veces seguidas, rápido y sin trabarte: «Un vaso es un vaso y un plato es un plato», «Es el vecino el que elige al alcalde y es el alcalde el que quiere que sean los vecinos el alcalde» o «Anatomía de un farsante». Si lo clavas, avanzas 1. Si te trabas, «¡Anotop At!»: bebes 3.
- «Lo clavó: avanza 1» → avanza 1
- «¡Anotop At!: bebe 3» → bebe 3
- **Cambio:** Trabarse pasa de 2 a 3 tragos; el premio (avanzar 1) ya sale en el texto.

### 4. ¡Manda Huevos!

- **Se lee:** Micrófono abierto y tú sin saberlo. Susurra a alguien lo que de verdad piensas de otra persona de la mesa. Quien te ha oído decide: o lo filtra en voz alta, la mesa grita «¡manda huevos!» y bebes tú 3, o guarda el secreto y se bebe los 3 en tu lugar.
- «Lo ha filtrado» → bebe 3
- «Guarda el secreto» → elige a alguien que bebe 3

### ✏️ Escaños (5, 10, 15, 20, 25, 30, 35)

- **Se lee:** De escaño a escaño y tiro porque me toca… si superas la prueba. Si no, te quedas aquí y bebes un hidalgo.
- **Prueba:** una al azar de 11 (ver al final).
- «Superada: salta a la 10 y tira» → va a la 10, tira otra vez
- «No la superó: se queda y bebe un hidalgo» → bebe un hidalgo
- **Cambio:** Fallar la prueba ya no sale gratis: te quedas y bebes un hidalgo.

### ✏️ 6. El Falcon

- **Se lee:** Quieres coger el avión oficial para ir a un concierto. Tienes 15 segundos para justificar ante la prensa (la mesa) por qué el viaje era imprescindible. Si te lo compran, vuelas a la 12. Si no, te quedas en tierra y bebes un hidalgo.
- «Se lo compran: vuela a la 12» → va a la 12
- «No cuela: se queda y bebe un hidalgo» → bebe un hidalgo
- **Cambio:** Si no cuela, además de quedarte bebes un hidalgo.

### 8. Puertas Giratorias

- **Se lee:** Sospechamos que quien va en cabeza quiere llegar al poder para acabar de alto cargo en una gran empresa a cambio de favores. Durante diez minutos, beberá cada vez que beba quien va en último lugar. Y tú bebes 2 ahora mismo, que también hay sospechas sobre ti.
- «Que se abra la investigación» → bebe 2, efecto: «{first} bebe 1 cada vez que beba {last}» (10 min)

### 12. No Dormiría Tranquilo

- **Se lee:** Señala a alguien y explica en una frase por qué jamás pactarías con esa persona. Acto seguido, abrazo solemne de diez segundos mientras le susurras qué ministerio le das. Al separaros, lo anuncia en voz alta como si fuera un honor. Bebéis 2 cada uno.
- «Pacto anunciado» → bebe 2; elige a alguien que bebe 2

### 13. Cinco Días de Reflexión

- **Se lee:** Te tomas cinco días para pensar si merece la pena. Explica qué es lo más loco que has hecho por amor. Si la mesa no lo aprueba, bebes 4 tragos. Si lo aprueba, te jodes, porque por algo estás reflexionando.
- «Aprobado: te jodes» → sin efecto (es el desenlace bueno)
- «No es para tanto: bebe 4» → bebe 4

### ✏️ 16. Encuesta del CIS

- **Se lee:** Haz una pregunta indiscreta para responder a mano alzada, por ejemplo: «¿quién ha cotilleado a su ex este mes?». Antes de que voten, di en voz alta cuántas manos se van a levantar. Si clavas el número, subes a la 28. Si no, te quedas y bebes un hidalgo.
- «Clavó el número: sube a la 28» → va a la 28
- «Falló: se queda y bebe un hidalgo» → bebe un hidalgo
- **Cambio:** Si fallas el número, además de quedarte bebes un hidalgo.

### ✏️ 17. ¿Por Qué No Te Callas?

- **Se lee:** Cumbre internacional. Señala a un jugador y suéltale «¿por qué no te callas?». No puede hablar hasta tu próximo turno. Cada vez que hable, bebe 3.
- «Elegir a quién callar» → efecto: «{picked} no puede hablar hasta el turno de {self}. Cada vez que hable, bebe 3»; elige a alguien
- **Cambio:** Cada vez que hable quien está callado, 3 tragos en vez de 1.

### ✏️ 21. La Sobremesa

- **Se lee:** Te tocaba beber y no estabas: seguías de sobremesa. Ahora, por hacerte de rogar, bebes 4 tragos.
- **Letra pequeña:** Y la primera persona que te haya mirado mientras se leía la carta bebe otros 4, por complicidad.
- «Señalar cómplice» → bebe 4; elige a alguien que bebe 4
- **Cambio:** Lo de «la primera persona que te haya mirado» pasa a letra pequeña: leído en voz alta, nadie te miraba.

### ✏️ 23. Yo Nunca: Comisión de Investigación

- **Se lee:** Sospechas de alguien. Clávale la mirada y di un «yo nunca he…» pensado para que tenga que beber. Todo el que lo haya hecho bebe 2. Si bebe media mesa o más, avanzas 1. Si no bebe nadie, la comisión se archiva y la pagas tú: bebes 3.
- «Bebió media mesa o más: avanza 1» → avanza 1
- «Bebieron unos pocos» → sin efecto (es el desenlace bueno)
- «Nadie bebió» → bebe 3
- **Cambio:** El premio (si bebe media mesa, avanzas 1) ya sale en el texto.

### ✏️ 26. Partygate

- **Se lee:** Cierra los ojos y cuenta hasta diez. La mesa elige en silencio a una persona, que da un trago. Abre los ojos: todos juran que aquello era una reunión de trabajo. Señala a quien ha bebido. Si aciertas, bebe 2 más. Si fallas, bebes tú 3.
- «Acertó: el culpable bebe 2» → elige a alguien que bebe 2
- «Falló: bebe 3» → bebe 3
- **Cambio:** Texto y botón no coincidían (el texto decía 1 trago y el botón 2): ahora dicen 2. Fallar pasa de 2 a 3.

### ✏️ 27. Me He Equivocado de Botón

- **Se lee:** Hoy votas siempre lo contrario de lo que quieres. La mesa te hace cinco preguntas de sí o no a toda velocidad («¿tienes ombligo?», «¿te cae bien Carlos?») y debes responder siempre mentira. Si dices una verdad o te lo piensas, vuelves a la 18 y bebes un hidalgo.
- «Mintió en todas: se queda» → sin efecto (es el desenlace bueno)
- «Dijo una verdad: vuelve a la 18 y bebe un hidalgo» → va a la 18, bebe un hidalgo
- **Cambio:** Decir una verdad: vuelves a la 18 y además bebes un hidalgo.

### 28. Cárcel por Amar

- **Se lee:** ¿A quién le dijiste «te quiero» por última vez? Bueno, tampoco nos importa. Bébete un vaso, porque en este país está prohibido amar.
- «Condena cumplida» → bebe un vaso

### 31. La República de los 8 Segundos

- **Se lee:** Tienes 8 segundos para terminarte lo que te quede en el vaso y gritar «¡In, inda, independència!». Si no te da tiempo, pasas una ronda entera con los brazos como si llevaras esposas.
- «Independencia lograda» → bebe lo que quedaba en el vaso
- «No le dio tiempo» → bebe lo que quedaba en el vaso, efecto: «{self} lleva los brazos esposados hasta su próximo turno»

### 32. Los Juegos de Madrid

- **Se lee:** Y dale, que no te cansas de intentarlo. A la de tres, señalad a quien creáis que más veces va a intentar ligar esta noche sin conseguirlo. Esa persona bebe 5 para soltarse (aún más, si es posible) y reparte otros 5.
- «Ya hay candidatura» → elige a alguien que bebe 5; reparte 5 tragos

### 34. Se Comen los Perros

- **Se lee:** Debate presidencial. La persona de tu izquierda termina la frase: «En Valladolid se comen…». Cuanto más absurdo, mejor. Tienes 20 segundos para demostrarlo con datos, testigos y mucha indignación. Si la mesa te cree, avanzas 2. Si no, bebes 3.
- «Le creen» → avanza 2
- «No le creen» → bebe 3

### 36. Moción de Censura

- **Se lee:** Cada jugador te reprocha algo disparatado que nunca has hecho y tú te justificas de la manera más surrealista posible. Después vota la mesa. Si te salvas, te quedas. Si no, retrocedes 5 casillas y bebes 3.
- «Se salva: se queda» → sin efecto (es el desenlace bueno)
- «Censura: retrocede 5 y bebe 3» → retrocede 5, bebe 3

### ✏️ 38. El Chivatazo de Hacienda

- **Se lee:** Hacienda ha filtrado a la prensa que tus ingresos no cuadran con lo declarado. Explica de dónde sale el dinero.
- **Letra pequeña:** Si tus fuentes de ingresos eran cosas normales, no cuadra: bebes 5. Si la mesa cree que cuadran, mandas 5.
- «Cuadra: manda 5» → elige a alguien que bebe 5
- «No cuadra: bebe 5» → bebe 5
- **Cambio:** El giro («si tus ingresos son normales, no cuadra») pasa a letra pequeña: si se lee antes, nadie da fuentes normales.

### 39. Forma tu Gobierno

- **Se lee:** Has ganado las elecciones. Elige vicepresidencia y repartid entre los dos 15 tragos, como mínimo entre 2 personas. Si llegas a tu próximo turno, te juegas el Referéndum final.
- «Formar gobierno» → forma gobierno; elige a alguien; reparte 15 tragos

### 40. El Referéndum Final «Soria Lliure»

- **Se lee:** Tras una gran campaña, el Congreso decide. ¿Merece apoyo la independencia que lidera quien ha ganado las elecciones? ¿Ha sido su campaña lo bastante buena? Vota la mesa, a la de tres. Si sale adelante, la presidencia se merece un chupito. Si no, os debe una ronda de chupitos esta noche.
- «Sale adelante» → bebe un chupito, gana
- «La mesa la tumba» → pierde el referéndum

## Trampas de partido

En todas actúa quien cae. Si la carta no trae botones propios, la app pone «Aguantó el papel» (avanza 1) y «Se salió del papel» (castigo, cuenta como fraude y el Provocador avanza 1).

### Frente Popular del Pinar

#### A Ver el iPhone, Comunista

- **Se lee:** El Provocador dice que no puedes tener un iPhone. Si todos en la partida tenéis uno, te salvas y el Provocador bebe 5 tragos. Si alguien no tiene iPhone, te jodiste: 3 tragos por cada persona que no tenga.
- «Todos tienen iPhone» → el Provocador bebe 5
- «Falta alguno» → cuenta: 3 tragos por cada uno

#### Carlismo

- **Se lee:** A todo el mundo le gusta Carl, el de Los Simpson, pero a ti no. Y eso es racismo: bebe 5 tragos. Y si el de tu derecha se sabe el lema del carlismo, puedes mandar un hidalgo a otra persona.
- **Letra pequeña:** El lema: «Dios, Patria, Fueros, Rey».
- «Se lo sabía» → bebe 5; elige a alguien que bebe un hidalgo
- «Ni idea» → bebe 5

#### Exprópiese el Bar

- **Se lee:** Anuncia la colectivización del bar donde estáis: las cañas pasan a ser del pueblo. El Provocador, como dueño, te pide que pagues la ronda. Si pagas, defiendes la propiedad privada o dices «hombre, visto así…», hidalgo.
- «Aguantó el papel» → avanza 1
- «Se salió del papel» → bebe un hidalgo; el Provocador avanza 1

### Deconstruides

#### El Taller de Micromachismos

- **Se lee:** Tienes 30 segundos para sermonear al Provocador, usando la «e» de compañere, por su postura opresora al sentarse. Si se te escapa un «bro», un «tío» o le das la razón, bebes 4.
- «Aguantó el papel» → avanza 1
- «Se salió del papel» → bebe 4; el Provocador avanza 1

#### Llorando por Mis Privilegios

- **Se lee:** Llora en público durante 20 segundos por tus privilegios masculinos. Mientras, el Provocador te habla del partido de anoche. Si entras al trapo con el fútbol, hidalgo.
- «Aguantó el papel» → avanza 1
- «Se salió del papel» → bebe un hidalgo; el Provocador avanza 1

#### La Barbacoa Heteropatriarcal (castiga la risa)

- **Se lee:** Barbacoa de colegas. Escandalízate por la masculinidad tóxica de cada uno de los miembros de la mesa. Si te entra la risa es porque solo quieres ligar con la excusa. Y eso está feo: bebe 10 tragos. Si no, manda 5 a cualquier machote.
- «Aguantó: manda 5» → elige a alguien que bebe 5
- «Se rio: bebe 10» → bebe 10; cuenta como salirse del papel: el Provocador avanza 1

### Partido Pijo Soriano

#### La Prueba de las Manos

- **Se lee:** En un evento del colegio mayor te piden que muestres las manos para una foto. Lo que no saben es que tienes callos de trabajar en verano. Enseña las manos. ¿Son las de alguien que ha cogido la pala? Si no es así, mandas 5 tragos a quien ha dudado de ti. Si se nota que has trabajado, bebes 5 por impostor.
- «Ni un callo: manda 5» → elige a alguien que bebe 5
- «Ahí hay callo: bebe 5» → bebe 5

#### Siete del IBEX

- **Se lee:** Llevas fardando toda la campaña de que, si ganas, las empresas van a ir por las nubes contigo a la cabeza. Pero alguien de prensa te pregunta por 7 empresas del IBEX 35. Mandas 2 tragos por cada una que te sepas, pero bébete 3 por cada una que te equivoques o te falte para llegar a las 7.
- «Contar aciertos» → cuenta: 3 por cada fallo, reparte 2 por acierto

#### ¿Cuánto Cuesta un Café?

- **Se lee:** El Provocador te pregunta a toda velocidad el precio de cinco cosas normales: un café, el autobús, una barra de pan… Contesta siempre con cifras de otro planeta y sin pestañear. Si dices un precio realista o dudas, hidalgo y retrocedes 2.
- «Aguantó el papel» → avanza 1
- «Se salió del papel» → bebe un hidalgo, retrocede 2; el Provocador avanza 1

### Soria Primero

#### La Manifestación Ultranacionalista

- **Se lee:** ¡Arriba Soria! Ponte en pie y da un mitin exigiendo la pureza soriana absoluta. Mientras, el Provocador te hace fotos con la peor cara posible. Si paras para posar o pides ver la foto, bebes 4.
- «Aguantó el papel» → avanza 1
- «Se salió del papel» → bebe 4; el Provocador avanza 1

#### La Cacería Callejera

- **Se lee:** Exige mano dura, golpea la mesa con una botella vacía y grita consignas con cara de psicópata. El Provocador te pide que le expliques la Agenda 2030 con calma. Si te ablandas o le das un argumento sensato, bebes 4.
- «Aguantó el papel» → avanza 1
- «Se salió del papel» → bebe 4; el Provocador avanza 1

#### Las Paguitas

- **Se lee:** Explícale al de tu derecha las 5 paguitas a la gente de fuera que quieres que dejen de dar. Deben ser surrealistas y sin sentido: «a la gente de Salamanca le pagan la gelatina si nació un día par». Si no se ríe, bebes 5 tragos. Si se ríe, bebe 5 tragos.
- «Se rio: bebe 5» → elige a alguien que bebe 5
- «No se rio» → bebe 5

#### La Calva

- **Se lee:** Alguien de la mesa te pregunta si te rapas o el peinado es así, de pelo pobre. El grupo decidirá si tu futuro es calvo, te afeites o no. Los calvos son un colectivo oprimido: si deciden que sí, manda 4 tragos, que bastante tienes. Si tienes pelazo, bebe 4 tragos.
- «Futuro calvo: manda 4» → elige a alguien que bebe 4
- «Pelazo: bebe 4» → bebe 4

### Soria.ai

#### La Privatización Algorítmica (castiga la risa)

- **Se lee:** Haz un pitch caminando por la sala para sustituir a los médicos de Soria por una IA de pago. El Provocador te cuenta que su abuela está en lista de espera. Si muestras empatía o defiendes lo público, vaso de penalti. Si te ríes mientras lo dices, también.
- «Aguantó el papel» → avanza 1
- «Se salió del papel» → bebe un vaso de penalti; el Provocador avanza 1

#### Suscripción Premium

- **Se lee:** Todo en ti es de pago. Durante 2 rondas, el Provocador te pide favores normales: la hora, una servilleta, un poco de atención. Cobra cada cosa con su plan: «la empatía va en el Pro, 19,99 al mes». Si haces algo gratis, bebes 4.
- «Empieza la suscripción» → efecto: «{self} cobra por todo. Si hace algo gratis, bebe 4» (2 rondas)

#### ✏️ Soria Llena de Centros de Datos

- **Se lee:** Como tú, genie de las mates. Demuestra que en tu cabeza el algoritmo no ha ocupado todo el espacio. Cada persona del grupo, en orden, va a decir 3 números y tienes que recordarlos todos en orden. Por cada uno que falles bebes 2 tragos, y como mínimo un hidalgo. Si los aciertas todos, mandas un hidalgo.
- «Todos bien: manda un hidalgo» → elige a alguien que bebe un hidalgo
- «Falló alguno» → cuenta: 2 tragos por cada uno, mínimo 3
- **Cambio:** Fallar un número daba 2 tragos: ahora como mínimo un hidalgo.

### Sorie Diverse

#### Le Fieste de le E

- **Se lee:** Durante tres rondes ves e tener que habler con le «e». Si no lo haces, bebes 4 tragos cada vez que te pillen.
- «Empieze le fieste» → efecto: «{self} solo puede hablar con la «e». Si falla, bebe 4» (3 rondas)

#### ✏️ Mi Cuerpo, Mis Reglas

- **Se lee:** Alguien ha dicho que hay que apoyar el aborto, pero tú has escuchado que hay que apoyar al Oporto. Y allí que fuiste. ¿De qué tres maneras volverías de Oporto sin oprimir a nadie de camino? Si nos convences, mandas un hidalgo. Si no, hidalgo para ti.
- «Convence: manda un hidalgo» → elige a alguien que bebe un hidalgo
- «No convence: bebe un hidalgo» → bebe un hidalgo
- **Cambio:** Medio vaso (2 tragos) pasa a un hidalgo, para quien convence y para quien no.

#### ✏️ La Funa

- **Se lee:** ¿Quién del grupo se las tira de aliade para ligar? Señalad todos a la de tres. Quien salga señalado bebe un vaso.
- «Ya hay funa» → elige a alguien que bebe un vaso
- **Cambio:** Errata: «un vaso de trago» → «un vaso».

### Acción Casta

#### ✏️ El Registro del Maletín

- **Se lee:** La policía abre tu equipaje y saca un arnés de cuero, fustas y un plug. Santíguate y jura que es un soporte lumbar. Debes explicar a qué te dedicas para no dejar ningún tipo de duda que pueda poner en juego tu reputación en la iglesia. Si no queda ninguna, avanzas 1. Si queda alguna, bebes 4.
- «No queda ninguna duda: avanza 1» → avanza 1
- «Queda alguna duda: bebe 4» → bebe 4
- **Cambio:** Era un juicio de la mesa con botones de «salirse del papel» (contaba fraude y hacía avanzar al Provocador): ahora tiene sus botones. Si no queda duda, avanzas 1.

#### La Flor (castiga la risa)

- **Se lee:** Cuentas cómo fue la primera vez que hiciste el amor: «aquellos recuerdos tras la boda, en un prado con flores y soleado…». Tienes que dar detalles dejando ver tu inocencia. Si te ríes, bebes 4 tragos.
- «Aguantó el papel» → avanza 1
- «Se salió del papel» → bebe 4; el Provocador avanza 1

#### Esa Boca, por Dios

- **Se lee:** Demasiada blasfemia. No puedes decir una palabrota en 3 turnos. Bebes 3 tragos cada vez que digas una, y el de tu derecha también.
- «Empieza la penitencia» → efecto: «Si {self} dice una palabrota, bebe 3, y {picked} también» (3 rondas); elige a alguien

### Búnker Soriano

#### La Gran Guerra

- **Se lee:** Por fin el momento que estabas deseando. Debes ALTERARTE MUCHO Y QUE TODO EL MUNDO SE ENTERE DE QUE YA ESTÁN AQUÍ. ¿Quién? No lo sabemos. Tienes que decir la lista de los 10 enemigos que vienen a por nosotros en 3, 2, 1… Si dudas, pierdes la credibilidad y bebes 4 tragos.
- «Aguantó el papel» → avanza 1
- «Se salió del papel» → bebe 4; el Provocador avanza 1

#### El Gran Apagón de Soria

- **Se lee:** Se va la luz en toda la provincia y por fin llega tu momento. Linterna del móvil en la frente: reparte 5 tragos de racionamiento explicando por qué cada uno merece sobrevivir.
- «Repartir 5 tragos» → reparte 5 tragos

#### ✏️ Alianzas para el Colapso

- **Se lee:** Explica de manera detallada con qué 4 grupos nos vamos a unir para salir adelante cuando llegue el gran colapso, y por qué: «los enanos consumen menos porque requieren menos energía y son gente muy fuerte…». Si todo el grupo lo aprueba, avanzas 1. Si no, bebes 4 tragos.
- «Toda la mesa lo aprueba: avanza 1» → avanza 1
- «Alguien no lo aprueba: bebe 4» → bebe 4
- **Cambio:** Igual que El maletín: es una aprobación de la mesa, no salirse del papel. Si todos lo aprueban, avanzas 1.

### Soria Slow

#### La Ceremonia del Cacao en la Laguna Negra

- **Se lee:** Guía a la mesa en una meditación de un minuto con voz susurrante, dando gracias a la Pachamama soriana. Al terminar, cobra 90 euros por cabeza. El Provocador te pregunta si aceptas Bizum.
- **Letra pequeña:** Si has perdido la voz zen en algún momento, bebes 4.
- «Aguantó el papel» → avanza 1
- «Se salió del papel» → bebe 4; el Provocador avanza 1

#### Ovejas Premium

- **Se lee:** El Parlamento pregunta cómo puedes facturar dos millones de euros al año vendiendo mantas de lana a 400 euros la manta. Explica por qué son tan caras. ¿Convence? Si sí, manda 4. Si no, bebe 4.
- «Convence: manda 4» → elige a alguien que bebe 4
- «No convence: bebe 4» → bebe 4

#### Cata de Agua Ancestral

- **Se lee:** Haz una cata de agua del grifo como si fuera un elixir milenario: color, energía, notas de pinar y precio por sorbo. El Provocador la ha visto salir del grifo y lo va contando. ¡No te pueden pillar!
- **Letra pequeña:** Si lo has reconocido o has perdido la paz interior, bebes 3 y retrocedes 1.
- «Aguantó el papel» → avanza 1
- «Se salió del papel» → bebe 3, retrocede 1; el Provocador avanza 1

### Disciplina 4:30

#### ✏️ Tu Rutina de Alfa

- **Se lee:** Tienes que contar tu rutina de alfa diaria.
- **Letra pequeña:** Bebes 2 tragos por cada término de tiempo que hayas usado («por la mañana», «después»…), y como mínimo un hidalgo.
- «Contar deslices» → cuenta: 2 tragos por cada uno, mínimo 3
- **Cambio:** Un desliz daba 2 tragos: ahora como mínimo un hidalgo.

#### ✏️ Volver a Ser Alfas

- **Se lee:** ¿Qué cinco medidas tomarías para que los niños del futuro vuelvan a ser alfas si llegas al poder? El Provocador hace de ultra rapado y aplaude todo lo que suene a mano dura. Consigue que rechace al menos una propuesta por pasarte de rosca. Si te las aplaude todas, vaso de penalti.
- «Rechazó alguna: avanza 1» → avanza 1
- «Aplaudió todas: vaso de penalti» → bebe un vaso de penalti
- **Cambio:** Dependía de «el calvo», que no siempre juega. Ahora juzga el Provocador haciendo de ultra rapado; botones propios.

#### La Ronda de Cumplidos

- **Se lee:** Empezando por el Provocador, cada jugador te dice mirándote a los ojos algo bonito y sincero de ti. Tú solo puedes responder cosas que diría el fucking Alejandro Magno (o Jordi Wild). Si das las gracias o devuelves un cumplido, vaso de penalti.
- «Aguantó el papel» → avanza 1
- «Se salió del papel» → bebe un vaso de penalti; el Provocador avanza 1

### Primero los Perros

#### ✏️ Mi Vida Sin Carne

- **Se lee:** Tienes que explicar por qué te sientes mucho mejor desde que dejaste de comer carne, para concienciar a la población.
- **Letra pequeña:** Bebes 2 tragos por cada verdura que hayas mencionado, o por cada vez que hayas dicho «verdura», y como mínimo un hidalgo.
- «Contar verduras» → cuenta: 2 tragos por cada uno, mínimo 3
- **Cambio:** Una verdura daba 2 tragos: ahora como mínimo un hidalgo.

#### El Incidente de la Fiesta de Furros

- **Se lee:** La prensa te pilló en una fiesta de furros y ha sido escándalo mundial. Debes explicar qué hacías en aquella velada para no perder a tus votantes y tu familia. Si es convincente, mandas 5 tragos al candidato que crees que dio el chivatazo en la fiesta. Si no, bebes a cuatro patas, digo, cuatro tragos.
- «Convence: manda 5» → elige a alguien que bebe 5
- «No convence: bebe 4» → bebe 4

#### Tus Candidatos

- **Se lee:** ¿Cuáles serán los candidatos del partido animalista? Desde la cabeza del partido te recomiendan elegir perfiles conocidos, como Bojack Horseman, Dumbo… Elige 5 personajes conocidos y explica por qué son los elegidos. La mesa votará. Si no los aceptan, bebes 4 tragos. Si los aceptan, los mandas.
- «Aceptados: manda 4» → elige a alguien que bebe 4
- «Rechazados: bebe 4» → bebe 4

## Pruebas de escaño

Si la mesa no da la prueba por buena: te quedas y bebes un hidalgo.

- Papeleta: arruga una servilleta y encéstala en un vaso desde un paso de distancia. Dos intentos.
- Minuto de oro: cierra los ojos y di «¡tiempo!» cuando creas que han pasado diez segundos. Alguien cronometra. Vale fallar por uno.
- Mitin mudo: explica una promesa electoral solo con gestos. Si la mesa la adivina en 20 segundos, lo consigues.
- Valladolid al revés: deletrea «Valladolid» de atrás adelante en 15 segundos, sin fallos.
- A la pata coja: di cinco partidos del juego sin apoyar el otro pie ni repetir.
- Pacto telepático: elige pareja. A la de tres decís a la vez «izquierda», «centro» o «derecha». Dos intentos para coincidir.
- Cara de escrutinio: elige en secreto indignación, orgullo o resaca y ponla en la cara, sin hablar. Si la mayoría la adivina a la primera, vale.
- Reparto de ministerios: da a cada jugador un ministerio inventado que le venga clavado. Tres segundos por persona.
- Doble de campaña: imita a alguien de la mesa sin decir quién es. Si lo adivinan en 10 segundos, lo consigues.
- Eslogan: inventa en 10 segundos un eslogan de campaña que rime con «Soria». «Gloria», «historia» y «memoria» no valen.
- Rueda de prensa: la mesa te hace tres preguntas incómodas seguidas y respondes a todas sin decir «sí», «no» ni «bueno».
