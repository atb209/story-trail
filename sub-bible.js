/* Story Trail Bible. Stories are retold in plain words that stay close to the text, and each
   lesson says which chapters it comes from so a family can read the passage together. Memory
   verses are quoted exactly (sub-bible-verses.js, made by a script from the Bible text itself)
   in the Berean Standard Bible or the King James Version: the choice is in Grown-ups, Subjects.
   Little learners hear the story and say the verse with Pip. Readers answer from memory, put
   events in order, and fill in a verse with more words missing each time it comes back. */
(function () {
  "use strict";
  const RR = window.RR, SUB = RR.subjects;
  const little = [
    { id: "lb1", t: "God Made Everything", p: "🌍", note: "From Genesis 1", verse: "Genesis 1:1", cards: [
      ["🌌", "Long, long ago, there was nothing at all. Then God made everything. The Bible begins: in the beginning, God created the heavens and the earth."],
      ["🌞", "God said, “Let there be light,” and there was light. He made the sky, the land and the seas. He made the sun, the moon and the stars."],
      ["🐘", "God filled the water with fish and the sky with birds. He made every animal. Then God made people. God saw all that He had made, and it was very good."]],
      qs: [["Who made everything?", [["✨", "God"], ["👷", "A builder"], ["🐘", "An elephant"]], "God made the heavens and the earth."],
        ["What did God make to shine in the day?", [["🌞", "The sun"], ["🐟", "A fish"], ["🌳", "A tree"]], "God made the sun to light the day."],
        ["When God saw all He had made, what was it like?", [["👍", "Very good"], ["👎", "Very bad"], ["😴", "Very boring"]], "God saw that it was very good."]] },
    { id: "lb2", t: "God Made People", p: "👫", note: "From Genesis 1 and 2", verse: "Psalm 139:14", cards: [
      ["🧍", "God made the first man from the dust of the ground and breathed life into him. His name was Adam."],
      ["🌳", "God put Adam in a beautiful garden called Eden. Adam gave names to all the animals."],
      ["👫", "God made a woman, Eve, to be with Adam. God made people in His own image, to know Him and love Him."]],
      qs: [["What was the first man's name?", [["🧍", "Adam"], ["🦁", "Daniel"], ["🚢", "Noah"]], "The first man was Adam."],
        ["Where did God put Adam?", [["🌳", "In a garden"], ["🏙️", "In a city"], ["🚢", "On a boat"]], "God put Adam in the garden of Eden."],
        ["Who made you?", [["✨", "God"], ["🤖", "A robot"], ["🏪", "A store"]], "God made every person, and He made you."]] },
    { id: "lb3", t: "Noah and the Ark", p: "🚢", note: "From Genesis 6 to 9", verse: "Genesis 9:13", cards: [
      ["🚢", "People had turned away from God and filled the earth with wrong. But Noah walked with God. God told Noah to build a great boat called an ark."],
      ["🐘", "Noah obeyed. He took his family and two of every kind of animal into the ark. Then rain fell for forty days and forty nights."],
      ["🌈", "Water covered the whole earth, but God kept everyone in the ark safe. Afterward God put a rainbow in the sky as a sign of His promise."]],
      qs: [["What did God tell Noah to build?", [["🚢", "An ark"], ["🏠", "A house"], ["🗼", "A tower"]], "God told Noah to build an ark, a great boat."],
        ["What went into the ark with Noah's family?", [["🐘", "Animals"], ["🚗", "Cars"], ["🧸", "Toys"]], "Two of every kind of animal went in."],
        ["What did God put in the sky as a sign of His promise?", [["🌈", "A rainbow"], ["⭐", "A star"], ["☁️", "A cloud"]], "The rainbow is the sign of God's promise."]] },
    { id: "lb4", t: "Abraham Trusts God", p: "✨", note: "From Genesis 12, 15 and 21", verse: "Genesis 18:14", cards: [
      ["🏜️", "God spoke to a man named Abraham. God told him to go to a land that He would show him. Abraham trusted God and went."],
      ["✨", "Abraham and his wife Sarah had no children, and they were old. God promised them a son, and a family as many as the stars."],
      ["👶", "God kept His promise. Sarah had a baby boy, and they named him Isaac. Nothing is too hard for God."]],
      qs: [["What did Abraham do when God told him to go?", [["🚶", "He went"], ["🙉", "He did not listen"], ["😴", "He went to sleep"]], "Abraham trusted God and went."],
        ["God said Abraham's family would be as many as what?", [["✨", "The stars"], ["🖐️", "Five fingers"], ["🐫", "Two camels"]], "God promised a family as many as the stars."],
        ["What was the name of Abraham and Sarah's son?", [["👶", "Isaac"], ["🚢", "Noah"], ["👑", "David"]], "Their son was named Isaac."]] },
    { id: "lb5", t: "Joseph Forgives", p: "🧥", note: "From Genesis 37 to 45", verse: "Psalm 56:3", cards: [
      ["🧥", "Jacob had twelve sons. He gave his son Joseph a beautiful coat. Joseph's brothers were jealous, and they sold him to be a slave in Egypt."],
      ["👑", "God was with Joseph in Egypt. God helped Joseph, and the king put him in charge of all the food in the land."],
      ["🤗", "When there was no food at home, Joseph's brothers came to Egypt. Joseph forgave them and took care of his whole family."]],
      qs: [["What did Joseph's father give him?", [["🧥", "A coat"], ["🐴", "A horse"], ["⚽", "A ball"]], "Jacob gave Joseph a beautiful coat."],
        ["Who was with Joseph in Egypt?", [["✨", "God"], ["🧍", "Nobody"], ["🦁", "A lion"]], "God was with Joseph."],
        ["What did Joseph do when his brothers came?", [["🤗", "He forgave them"], ["😡", "He hurt them"], ["🙈", "He hid from them"]], "Joseph forgave his brothers."]] },
    { id: "lb6", t: "Baby Moses", p: "🧺", note: "From Exodus 1 and 2", verse: "Psalm 46:1", cards: [
      ["👶", "A cruel king in Egypt wanted to hurt the baby boys of God's people. One mother hid her baby as long as she could."],
      ["🧺", "Then she put him in a basket and set it among the reeds by the river. His big sister, Miriam, watched over him."],
      ["👸", "The king's daughter found the baby and kept him safe. She named him Moses. God had a big plan for Moses."]],
      qs: [["Where did the mother put her baby?", [["🧺", "In a basket"], ["🌳", "In a tree"], ["📦", "In a box"]], "She put him in a basket by the river."],
        ["Who watched over the baby?", [["👧", "His sister"], ["🐶", "His dog"], ["👑", "The king"]], "His sister Miriam watched over him."],
        ["What was the baby's name?", [["👶", "Moses"], ["🧥", "Joseph"], ["🐟", "Jonah"]], "The princess named him Moses."]] },
    { id: "lb7", t: "God Opens the Sea", p: "🌊", note: "From Exodus 3 to 14", verse: "Exodus 14:14", cards: [
      ["🔥", "When Moses grew up, God spoke to him from a burning bush. God sent Moses to lead His people out of Egypt, where they were slaves."],
      ["🌊", "The king's army chased them to the edge of the sea. God told Moses to lift his staff, and God opened a path through the water."],
      ["🙌", "God's people walked across on dry ground. God had saved them! They sang to thank Him."]],
      qs: [["How did God first speak to Moses?", [["🔥", "From a burning bush"], ["📞", "On a phone"], ["🐦", "From a bird"]], "God spoke to Moses from a burning bush."],
        ["What did God open for His people?", [["🌊", "A path in the sea"], ["🚪", "A big door"], ["🎁", "A present"]], "God opened a path through the sea."],
        ["Who saved the people?", [["✨", "God"], ["🐴", "The horses"], ["👑", "The king"]], "God saved His people."]] },
    { id: "lb8", t: "David and Goliath", p: "🐑", note: "From 1 Samuel 17", verse: "Joshua 1:9", cards: [
      ["🐑", "David was a shepherd boy. He took care of his father's sheep, and he trusted God."],
      ["🗡️", "A giant soldier named Goliath made fun of God's people. Everyone was afraid of him. But David knew that God would help him."],
      ["🏆", "David took his sling and five smooth stones. With one stone, the giant fell. God gave David the victory."]],
      qs: [["What was David's job?", [["🐑", "A shepherd"], ["🚒", "A firefighter"], ["🍞", "A baker"]], "David took care of sheep."],
        ["Who was Goliath?", [["🗡️", "A giant soldier"], ["👶", "A baby"], ["🐑", "A sheep"]], "Goliath was a giant soldier."],
        ["Who helped David win?", [["✨", "God"], ["🦁", "A lion"], ["👑", "The king"]], "God gave David the victory."]] },
    { id: "lb9", t: "Daniel and the Lions", p: "🦁", note: "From Daniel 6", verse: "Proverbs 3:5", cards: [
      ["🙏", "Daniel loved God and prayed to Him three times every day. Some men made a law that said people could pray only to the king."],
      ["🦁", "Daniel kept praying to God. So he was thrown into a den of hungry lions. The king was very sad."],
      ["😇", "God sent an angel to shut the lions' mouths. In the morning Daniel was safe, because he trusted in his God."]],
      qs: [["What did Daniel do three times every day?", [["🙏", "He prayed"], ["🏃", "He ran"], ["🎣", "He fished"]], "Daniel prayed to God three times a day."],
        ["Where was Daniel thrown?", [["🦁", "A lions' den"], ["🌊", "The sea"], ["🧺", "A basket"]], "Daniel was thrown into the lions' den."],
        ["Who shut the lions' mouths?", [["😇", "God's angel"], ["👑", "The king"], ["🧍", "Daniel"]], "God sent an angel to shut the lions' mouths."]] },
    { id: "lb10", t: "Jonah and the Big Fish", p: "🐋", note: "From Jonah 1 to 3", verse: "Psalm 145:9", cards: [
      ["⛵", "God told Jonah to go to the big city of Nineveh. But Jonah did not want to. He got on a boat going the other way."],
      ["🐋", "God sent a great storm. Jonah was thrown into the sea, and God sent a huge fish to swallow him. Jonah was inside the fish three days and three nights."],
      ["🙏", "Jonah prayed, and the fish spit him out on dry land. This time Jonah obeyed. The people of Nineveh were sorry, and God forgave them."]],
      qs: [["What did Jonah do when God told him to go?", [["⛵", "He ran away"], ["🚶", "He went right away"], ["😴", "He took a nap"]], "Jonah ran away on a boat."],
        ["What swallowed Jonah?", [["🐋", "A huge fish"], ["🦁", "A lion"], ["🐊", "A crocodile"]], "God sent a huge fish."],
        ["What did God do when the people were sorry?", [["💛", "He forgave them"], ["⛈️", "He sent a storm"], ["🚪", "He left them"]], "God forgave the people of Nineveh."]] },
    { id: "lb11", t: "Jesus Is Born", p: "⭐", note: "From Luke 1 and 2", verse: "Luke 2:11", cards: [
      ["😇", "An angel told a young woman named Mary that she would have a baby. He would be God's own Son, and she was to name Him Jesus."],
      ["⭐", "Mary and Joseph went to the town of Bethlehem. There was no room for them at the inn. Jesus was born and laid in a manger."],
      ["🐑", "That night angels told shepherds the good news: a Savior has been born! The shepherds hurried to see baby Jesus."]],
      qs: [["Who is Jesus?", [["✝️", "God's Son"], ["👑", "A king of Egypt"], ["🐑", "A shepherd boy"]], "Jesus is the Son of God."],
        ["Where was baby Jesus laid?", [["🌾", "In a manger"], ["🏰", "In a castle"], ["🚢", "In a boat"]], "Jesus was laid in a manger."],
        ["Who came to see baby Jesus that night?", [["🐑", "Shepherds"], ["🎣", "Fishermen"], ["🗡️", "Soldiers"]], "The shepherds hurried to see Him."]] },
    { id: "lb12", t: "Jesus Calms the Storm", p: "⛵", note: "From Mark 4", verse: "Mark 4:41", cards: [
      ["⛵", "Jesus and His friends were crossing a lake in a boat. Jesus was asleep. A great storm came, and waves crashed into the boat."],
      ["😨", "His friends were afraid. They woke Jesus and cried out for help."],
      ["🌤️", "Jesus stood up and told the wind and the waves to be still. The wind stopped, and the sea was calm. Even the wind and the sea obey Him."]],
      qs: [["What was Jesus doing when the storm came?", [["😴", "Sleeping"], ["🎣", "Fishing"], ["🏊", "Swimming"]], "Jesus was asleep in the boat."],
        ["How did His friends feel?", [["😨", "Afraid"], ["😂", "Silly"], ["🥱", "Sleepy"]], "They were afraid of the storm."],
        ["What happened when Jesus told the storm to be still?", [["🌤️", "It stopped"], ["⛈️", "It got worse"], ["❄️", "It snowed"]], "The wind stopped and the sea was calm."]] },
    { id: "lb13", t: "Jesus Feeds the Crowd", p: "🍞", note: "From John 6", verse: "John 6:35", cards: [
      ["👥", "A huge crowd followed Jesus to hear Him teach. It grew late, and the people were hungry. There were more than five thousand of them."],
      ["🍞", "A boy had five small loaves of bread and two fish. He gave them to Jesus. Jesus gave thanks to God for the food."],
      ["🧺", "Jesus gave the food to the people, and everyone ate as much as they wanted. There were twelve baskets left over!"]],
      qs: [["What did the boy have?", [["🍞", "Bread and fish"], ["🍕", "Pizza"], ["🍎", "Apples"]], "He had five loaves and two fish."],
        ["What did Jesus do before He shared the food?", [["🙏", "He gave thanks"], ["😴", "He rested"], ["🏃", "He ran away"]], "Jesus gave thanks to God."],
        ["How much food was left over?", [["🧺", "Twelve baskets"], ["🚫", "Nothing"], ["🍞", "One loaf"]], "Twelve baskets were left over."]] },
    { id: "lb14", t: "The Good Samaritan", p: "💛", note: "From Luke 10", verse: "Matthew 22:39", cards: [
      ["🛤️", "Jesus told a story. A man was walking down a road. Robbers hurt him, took his things, and left him lying there."],
      ["🚶", "Two men came by, one after the other. Each one saw the hurt man, but walked past on the other side."],
      ["💛", "Then a man from Samaria came. He stopped, cared for the man's hurts, and took him to an inn. Jesus said we should go and do the same."]],
      qs: [["What happened to the man on the road?", [["🤕", "Robbers hurt him"], ["🎁", "He got a gift"], ["🐴", "He found a horse"]], "Robbers hurt him and left him."],
        ["What did the first two men do?", [["🚶", "They walked past"], ["🤗", "They helped"], ["🎵", "They sang"]], "They walked past on the other side."],
        ["Who stopped to help?", [["💛", "The man from Samaria"], ["👑", "A king"], ["🧒", "A child"]], "The man from Samaria stopped and helped."]] },
    { id: "lb15", t: "Jesus Loves the Children", p: "🤗", note: "From Mark 10", verse: "Mark 10:14", cards: [
      ["🧒", "People were bringing little children to Jesus so He could bless them."],
      ["✋", "Jesus' friends tried to send them away. They thought Jesus was too busy for children."],
      ["🤗", "But Jesus told them to let the children come to Him. He took the children in His arms and blessed them."]],
      qs: [["Who was brought to Jesus?", [["🧒", "Little children"], ["🐑", "Sheep"], ["🗡️", "Soldiers"]], "People brought little children to Jesus."],
        ["Did Jesus want the children to come to Him?", [["👍", "Yes"], ["👎", "No"]], "Yes! Jesus welcomed the children."],
        ["What did Jesus do for the children?", [["🤗", "He blessed them"], ["🚪", "He sent them away"], ["🙈", "He hid"]], "Jesus took them in His arms and blessed them."]] },
    { id: "lb16", t: "Jesus Is Alive", p: "🌅", note: "From Luke 23 and 24 and Matthew 28", verse: "Matthew 28:6", cards: [
      ["✝️", "Jesus never did anything wrong. But He was put to death on a cross. He died to take away our sins, because He loves us."],
      ["⛰️", "His friends laid His body in a tomb, and a great stone was rolled in front of it. They were very sad."],
      ["🌅", "On the third day, the stone was rolled away. An angel said that Jesus was not there, for He had risen. Jesus is alive!"]],
      qs: [["Why did Jesus die on the cross?", [["💛", "To take away our sins"], ["🎁", "To get a prize"], ["❓", "For no reason"]], "Jesus died to take away our sins."],
        ["What happened on the third day?", [["🌅", "Jesus rose again"], ["🌧️", "It rained"], ["😴", "Everyone slept"]], "On the third day, Jesus rose from the dead."],
        ["Is Jesus alive today?", [["👍", "Yes"], ["👎", "No"]], "Yes! Jesus is alive."]] },
  ];

  const big = [
    { id: "bb1", t: "Creation", p: "🌍", note: "From Genesis 1 and 2", verse: "Genesis 1:1", cards: [
      ["🌌", "The Bible opens with the words “In the beginning.” Before anything else existed, God was there. He created the heavens and the earth by speaking: God said, “Let there be light,” and there was light."],
      ["🌊", "Genesis 1 tells of six days of creation. On the first three days God made light, then the sky, then dry land, seas and plants. On the next three He filled them: the sun, moon and stars; the fish and birds; then the land animals and people."],
      ["🧍", "People are special in creation. God made man and woman in His own image and put them in charge of caring for the earth and its creatures."],
      ["😌", "On the seventh day God rested from His work and blessed that day. Over and over the chapter says that God saw that it was good, and at the end, very good."]],
      qs: [["How did God create light?", ["He spoke, and it was so", "He built it from stars", "He found it in the sea"], "God said, “Let there be light,” and there was light."],
        ["What did God make on the sixth day?", ["Land animals and people", "The sun, moon and stars", "The seas and dry land"], "Land animals and the first people were made on the sixth day."],
        ["What makes people different from the rest of creation?", ["They are made in God's image", "They were made on the first day", "They can live in the sea"], "God made man and woman in His own image."],
        ["What did God do on the seventh day?", ["He rested and blessed the day", "He made the animals", "He made the stars"], "God rested on the seventh day and blessed it."]],
      order: { q: "Tap these in the order God made them.", items: ["Light", "Sky", "Land, seas and plants", "Sun, moon and stars", "Fish and birds", "Land animals and people"], why: "That is the order of the six days in Genesis 1." } },
    { id: "bb2", t: "The First Sin", p: "🌳", note: "From Genesis 3", verse: "Romans 6:23", cards: [
      ["🌳", "God gave Adam and Eve a beautiful garden and one command: they could eat from any tree except the tree of the knowledge of good and evil."],
      ["🐍", "The serpent tempted Eve. He twisted God's words and said that eating the fruit would make them like God. Eve ate the fruit, and she gave some to Adam, and he ate too."],
      ["😔", "At once they felt shame and hid from God. This was the first sin: choosing their own way instead of God's. Sin brought sorrow, hard work, and death into the world."],
      ["🌅", "God sent them out of the garden. But even then He gave a promise: one day a child of the woman would crush the serpent's head. Christians understand this as the first promise of a Savior."]],
      qs: [["What was the one thing God told Adam and Eve not to do?", ["Eat from one certain tree", "Leave the garden", "Name the animals"], "They could eat from any tree but the tree of the knowledge of good and evil."],
        ["Who tempted Eve?", ["The serpent", "Adam", "An angel"], "The serpent twisted God's words and tempted her."],
        ["What did Adam and Eve do after they sinned?", ["They hid from God", "They ran to God", "They planted a new tree"], "They felt shame and hid."],
        ["What is sin?", ["Choosing our own way instead of God's", "Making an honest mistake in math", "Feeling tired or hungry at night"], "Sin is turning from God's way to our own."],
        ["What promise did God give?", ["Someone would crush the serpent", "The garden would reopen soon", "Adam would never have to work"], "God promised that a child of the woman would crush the serpent's head."]] },
    { id: "bb3", t: "Noah and the Flood", p: "🚢", note: "From Genesis 6 to 9", verse: "Genesis 6:22", cards: [
      ["🌍", "As people spread over the earth, their wickedness grew, and it grieved God's heart. But Noah was a righteous man who walked with God."],
      ["🚢", "God told Noah that a flood was coming and gave him exact plans for an ark. Noah built it just as God said, and brought in his family and pairs of every kind of animal."],
      ["🌧️", "Rain fell for forty days and forty nights, and the waters covered even the mountains. Everyone in the ark was kept safe. After many months the waters went down, and the ark came to rest on the mountains of Ararat."],
      ["🕊️", "Noah sent out a dove, and it came back with a fresh olive leaf, so he knew the land was drying. When they left the ark, Noah built an altar and worshiped God."],
      ["🌈", "God made a covenant, a solemn promise: never again would a flood destroy all life on earth. He set the rainbow in the clouds as its sign."]],
      qs: [["Why was Noah different from the people around him?", ["He walked with God", "He was the strongest man", "He was a king"], "Noah was righteous and walked with God."],
        ["How long did the rain fall?", ["Forty days and forty nights", "Seven days", "One whole year"], "It rained forty days and forty nights."],
        ["What did the dove bring back?", ["An olive leaf", "A fish", "A stone"], "The fresh olive leaf showed that the waters were going down."],
        ["What is a covenant?", ["A solemn promise", "A kind of boat", "A long journey"], "A covenant is a solemn, binding promise."],
        ["What sign did God give for His promise?", ["The rainbow", "The dove", "The ark"], "God set the rainbow in the clouds as the sign."]] },
    { id: "bb4", t: "Abraham: Father of Faith", p: "✨", note: "From Genesis 12 to 22", verse: "Genesis 15:6", cards: [
      ["🏜️", "God called a man named Abram to leave his country and his father's house for a land God would show him. Abram was seventy-five years old. He went, not knowing where the road would end."],
      ["✨", "God promised to make Abram into a great nation and to bless all the families of the earth through him. One night God showed him the stars and said his children would be as many as those. Abram believed the LORD."],
      ["👶", "Abram and his wife Sarai were far too old to have children, and they waited many years. God gave them new names, Abraham and Sarah, and when Abraham was one hundred years old, their son Isaac was born."],
      ["⛰️", "Later God tested Abraham's trust, and Abraham did not hold back even his son. God provided a ram for the sacrifice instead, and Isaac lived. Abraham named that place “The LORD Will Provide.”"]],
      qs: [["What did God ask Abram to do first?", ["Leave his country", "Build an ark", "Fight a giant"], "God called him to leave his country for a new land."],
        ["What did God promise Abram?", ["A great nation, and blessing for all", "A golden palace in Egypt", "That he would never grow old"], "God promised a great nation and blessing for all the families of the earth."],
        ["How did Abram respond to God's promise about the stars?", ["He believed the LORD", "He laughed and walked away", "He asked for proof first"], "Abram believed the LORD."],
        ["What was the name of the promised son?", ["Isaac", "Jacob", "Moses"], "Isaac was born when Abraham was one hundred years old."]] },
    { id: "bb5", t: "Joseph: Meant for Good", p: "🧥", note: "From Genesis 37 to 50", verse: "Genesis 50:20", cards: [
      ["🧥", "Jacob loved his son Joseph and gave him a special robe. Joseph also had dreams that his family would bow down to him. His ten older brothers hated him for it."],
      ["⛓️", "The brothers sold Joseph to traders, who took him to Egypt as a slave. There he was accused of something he did not do and was put in prison. Yet the LORD was with Joseph."],
      ["🌾", "God gave Joseph the meaning of Pharaoh's dreams: seven years of plenty would be followed by seven years of famine. Pharaoh put Joseph in charge of storing grain for all Egypt."],
      ["🤗", "When the famine came, Joseph's brothers traveled to Egypt to buy food and bowed before him, not knowing who he was. Joseph wept, forgave them, and brought the whole family to live near him."],
      ["💛", "Joseph told his brothers that what they had meant for evil, God had meant for good, to save many lives."]],
      qs: [["Why did Joseph's brothers hate him?", ["Their father favored him", "He stole their sheep and goats", "He refused to work in the fields"], "Jacob favored Joseph, and Joseph's dreams made them angrier."],
        ["Where was Joseph taken as a slave?", ["Egypt", "Babylon", "Nineveh"], "Traders took him to Egypt."],
        ["What did Pharaoh's dreams mean?", ["Seven good years, then seven of famine", "Seven kings would attack from the north", "A great flood would cover the land"], "Seven years of plenty, then seven years of famine."],
        ["What did Joseph do when his brothers came?", ["He forgave them", "He sent them to prison for life", "He pretended he never knew them"], "Joseph wept and forgave them."],
        ["What did Joseph say about the wrong done to him?", ["God meant it for good", "It was just bad luck", "He would never forget it"], "What they meant for evil, God meant for good, to save many lives."]],
      order: { q: "Tap the parts of Joseph's story in order.", items: ["His father gives him a robe", "His brothers sell him", "He is put in prison", "He explains Pharaoh's dreams", "He forgives his brothers"], why: "Through every step, the LORD was with Joseph." } },
    { id: "bb6", t: "Moses and the Exodus", p: "🔥", note: "From Exodus 1 to 14", verse: "Exodus 14:14", cards: [
      ["🧱", "Many years after Joseph, the family of Israel had grown into a great people in Egypt. A new Pharaoh made them slaves and forced them to make bricks and build cities."],
      ["🔥", "God spoke to Moses from a bush that burned but was not burned up. God told Moses His name, “I AM,” and sent him to tell Pharaoh, “Let My people go.”"],
      ["🐸", "Pharaoh refused, again and again. God sent ten plagues on Egypt, among them frogs, hail, locusts and darkness. On the last night, the Passover, God's people were kept safe under the blood of a lamb, and Pharaoh let them go."],
      ["🌊", "Then Pharaoh changed his mind and chased them with chariots to the edge of the Red Sea. God drove the sea back with a strong wind, and Israel crossed on dry ground. The waters returned over Pharaoh's army."]],
      qs: [["How did God first speak to Moses?", ["From a burning bush", "In a dream about grain", "Through a letter"], "The bush burned but was not burned up."],
        ["What message did Moses bring to Pharaoh?", ["Let My people go", "Build a bigger city", "Come and see the sea"], "God said, “Let My people go.”"],
        ["How many plagues did God send on Egypt?", ["Ten", "Seven", "Three"], "There were ten plagues."],
        ["What is the night called when God's people were kept safe?", ["The Passover", "The Sabbath", "The Jubilee"], "It is called the Passover."],
        ["How did Israel cross the sea?", ["On dry ground", "In small boats", "By swimming"], "God drove the sea back, and they crossed on dry ground."]] },
    { id: "bb7", t: "The Ten Commandments", p: "📜", note: "From Exodus 19 and 20", verse: "Deuteronomy 6:5", cards: [
      ["⛰️", "Three months after leaving Egypt, Israel camped at Mount Sinai. There God made a covenant with them and gave the Ten Commandments."],
      ["🙏", "The first commandments are about loving God: have no other gods before Him, make no idols, do not misuse His name, and remember the Sabbath day to keep it holy."],
      ["🤝", "The rest are about loving other people: honor your father and mother; do not murder; be faithful in marriage; do not steal; do not give false testimony; do not covet what belongs to someone else."],
      ["💛", "Jesus later summed up the whole law in two commands: love the Lord your God with all your heart, soul, mind and strength, and love your neighbor as yourself."]],
      qs: [["Where did God give the Ten Commandments?", ["Mount Sinai", "Mount Ararat", "The Red Sea"], "God gave them at Mount Sinai."],
        ["What are the first commandments about?", ["Loving God", "Building the temple", "Planting crops"], "The first commandments are about loving and honoring God."],
        ["Which of these is one of the Ten Commandments?", ["Honor your father and mother", "Always eat with your right hand", "Travel only in the daytime"], "“Honor your father and mother” is one of the ten."],
        ["What does it mean to covet?", ["To want what belongs to someone else", "To tell a lie in front of a judge", "To forget what day of the week it is"], "To covet is to long for what belongs to another person."],
        ["How did Jesus sum up the law?", ["Love God and love your neighbor", "Work hard and save money", "Stay away from other people"], "Love God with all your heart, and love your neighbor as yourself."]],
      sort: { q: "Is this commandment about loving God or loving people?", bins: ["Loving God", "Loving people"], items: [["Have no other gods", 0], ["Remember the Sabbath", 0], ["Do not steal", 1], ["Honor your parents", 1], ["Make no idols", 0], ["Do not lie about others", 1]] } },
    { id: "bb8", t: "Joshua and Jericho", p: "🎺", note: "From Joshua 1 to 6", verse: "Joshua 1:9", cards: [
      ["🏞️", "After forty years in the wilderness, Moses died, and God chose Joshua to lead Israel into the land promised to Abraham. God told him to be strong and courageous."],
      ["🌊", "The Jordan River was in flood. When the priests carrying the ark of the covenant stepped into the water, the river stopped flowing, and the people crossed on dry ground."],
      ["🎺", "The city of Jericho had high walls. God told Israel to march around it once a day for six days. On the seventh day they marched around seven times, the priests blew their trumpets, and the people shouted."],
      ["🧱", "The walls fell down flat, and Israel took the city. God kept a woman named Rahab and her family safe, because she had hidden Israel's spies and trusted in the LORD."]],
      qs: [["Who led Israel after Moses?", ["Joshua", "Aaron", "Samuel"], "God chose Joshua."],
        ["What happened at the Jordan River?", ["It stopped so the people could cross", "It turned to blood for seven days", "It froze over in the night"], "The water stopped when the priests stepped in."],
        ["How many times did Israel march around Jericho on the seventh day?", ["Seven", "One", "Twelve"], "Seven times on the seventh day."],
        ["What happened when the people shouted?", ["The walls fell down", "The gates opened", "The sun stood still"], "The walls of Jericho fell down flat."],
        ["Why was Rahab kept safe?", ["She hid the spies and trusted the LORD", "She was the daughter of the king", "She paid a great deal of silver"], "Rahab hid the spies and trusted in the LORD."]] },
    { id: "bb9", t: "Ruth: Loyal Love", p: "🌾", note: "From Ruth 1 to 4", verse: "Ruth 1:16", cards: [
      ["😢", "In the days of the judges there was a famine. A woman named Naomi moved from Bethlehem to the land of Moab with her husband and two sons. There her husband and both sons died."],
      ["💛", "Naomi decided to go home. Her daughter-in-law Ruth, a woman of Moab, would not leave her. Ruth said that Naomi's people would be her people, and Naomi's God her God."],
      ["🌾", "In Bethlehem, Ruth gathered leftover grain in the fields so the two of them could eat. The field belonged to Boaz, a relative of Naomi's family. He noticed Ruth's kindness and protected her."],
      ["👶", "Boaz married Ruth, and they had a son named Obed. Obed became the grandfather of King David. So Ruth, once a stranger, became part of the family line of Jesus."]],
      qs: [["Where was Ruth from?", ["Moab", "Egypt", "Jericho"], "Ruth was a woman of Moab."],
        ["What did Ruth promise Naomi?", ["To stay with her and follow her God", "To send her money every year", "To visit her once every spring"], "Ruth would not leave Naomi."],
        ["How did Ruth find food?", ["She gathered leftover grain", "She caught fish in the river", "She sold her jewelry"], "She gathered grain left behind in the fields."],
        ["Who was Boaz?", ["A relative who married Ruth", "The king of Moab", "Naomi's oldest son"], "Boaz was a relative of Naomi's family, and he married Ruth."],
        ["Which king was Ruth's great-grandson?", ["David", "Saul", "Solomon"], "Obed was the father of Jesse, the father of David."]] },
    { id: "bb10", t: "David: A Heart for God", p: "👑", note: "From 1 Samuel 16 and 17", verse: "1 Samuel 16:7", cards: [
      ["🐑", "God sent the prophet Samuel to Bethlehem to anoint a new king from the sons of Jesse. Samuel looked at the tall older brothers, but God had chosen the youngest, David, who was out keeping the sheep."],
      ["💛", "God told Samuel not to judge by height or looks. People look at the outside, but the LORD looks at the heart."],
      ["🗡️", "The Philistine champion Goliath, a giant, challenged Israel's army for forty days. No one dared to fight him. David said that the battle belongs to the LORD."],
      ["🎯", "David refused the king's armor. He chose five smooth stones from a stream, and with his sling he struck the giant down. Later David became king and wrote many of the Psalms."]],
      qs: [["Who anointed David?", ["Samuel", "Saul", "Jesse"], "The prophet Samuel anointed him."],
        ["What was David doing when Samuel came?", ["Keeping the sheep", "Fighting in the army", "Studying in the palace"], "David, the youngest, was keeping the sheep."],
        ["What does the LORD look at?", ["The heart", "How tall someone is", "How rich someone is"], "People look at the outside, but the LORD looks at the heart."],
        ["What did David take to fight Goliath?", ["A sling and five stones", "The king's armor", "A sword and a spear"], "He took his sling and five smooth stones."],
        ["What did David say about the battle?", ["It belongs to the LORD", "It could not be won", "It was the king's to fight"], "David said the battle belongs to the LORD."]] },
    { id: "bb11", t: "Psalm 23: The Shepherd", p: "🐑", note: "From Psalm 23", verse: "Psalm 23:1", cards: [
      ["🎵", "The Psalms are the songbook of the Bible: one hundred fifty songs and prayers. David, who had been a shepherd, wrote Psalm 23, perhaps the best loved of them all."],
      ["🐑", "David pictures God as a shepherd and himself as a sheep. A good shepherd leads his sheep to green pastures and quiet waters. Because the LORD is his shepherd, David says he lacks nothing."],
      ["🌑", "Even in the darkest valley, David says he will fear no evil, because God is with him. A shepherd's rod and staff protect and guide the sheep."],
      ["🏠", "The psalm ends with hope: goodness and mercy will follow him all the days of his life, and he will dwell in the house of the LORD forever."]],
      qs: [["What is the book of Psalms?", ["A book of songs and prayers", "A book of laws", "A list of kings"], "The Psalms are songs and prayers."],
        ["In Psalm 23, who is the shepherd?", ["The LORD", "David", "Samuel"], "The psalm begins, “The LORD is my shepherd.”"],
        ["Why does David say he will fear no evil?", ["God is with him", "He is a great soldier", "The valley is not really dark"], "He will fear no evil because God is with him."],
        ["Where does David say he will dwell forever?", ["In the house of the LORD", "In the green pastures", "In the king's palace"], "He will dwell in the house of the LORD forever."]] },
    { id: "bb12", t: "Daniel: Faithful in Babylon", p: "🦁", note: "From Daniel 1, 3 and 6", verse: "Proverbs 3:5-6", cards: [
      ["🏛️", "The army of Babylon conquered Jerusalem and carried many young people away, Daniel among them. In a foreign land, Daniel decided in his heart to stay faithful to God."],
      ["🔥", "Daniel's three friends, Shadrach, Meshach and Abednego, refused to bow to a golden statue. They were thrown into a blazing furnace, and God kept them from harm. Not even their clothes were burned."],
      ["🙏", "Years later, jealous officials tricked King Darius into making a law against praying to anyone but the king. Daniel went home and prayed three times a day, just as he always had."],
      ["🦁", "Daniel was thrown into the lions' den. At dawn the king hurried there and called out, and Daniel answered: God had sent His angel and shut the lions' mouths."]],
      qs: [["Where was Daniel taken?", ["Babylon", "Egypt", "Rome"], "He was carried away to Babylon."],
        ["Why were Daniel's three friends thrown into the furnace?", ["They would not bow to a statue", "They stole the king's gold", "They ran from the army"], "They refused to bow to the golden statue."],
        ["What did Daniel do when praying was against the law?", ["He kept praying as before", "He stopped for thirty days", "He prayed only in secret caves"], "He prayed three times a day, just as he always had."],
        ["How was Daniel kept safe from the lions?", ["God sent His angel", "The lions were asleep", "The king's guards fought them"], "God sent His angel and shut the lions' mouths."]] },
    { id: "bb13", t: "Jonah and God's Mercy", p: "🐋", note: "From Jonah 1 to 4", verse: "Psalm 145:8", cards: [
      ["⛵", "God told the prophet Jonah to go to Nineveh, a great and wicked city, and warn its people. Jonah ran the other way and boarded a ship bound for Tarshish."],
      ["🌊", "The LORD sent a violent storm. Jonah told the sailors to throw him into the sea, and the storm stopped. The LORD appointed a great fish to swallow Jonah, and he was inside it three days and three nights."],
      ["🙏", "From inside the fish Jonah prayed, and the fish vomited him onto dry land. God spoke to Jonah a second time, and this time he went. The people of Nineveh believed God and turned from their evil ways."],
      ["💛", "God had compassion and did not destroy the city. Jonah was angry about it. God taught him that He cares about all people, even Israel's enemies."]],
      qs: [["Where did God send Jonah?", ["Nineveh", "Tarshish", "Bethlehem"], "God sent him to Nineveh."],
        ["What did Jonah do first?", ["He ran the other way", "He went at once", "He asked for a sign"], "He boarded a ship going the other way."],
        ["How long was Jonah inside the fish?", ["Three days and three nights", "Forty days and nights", "One night"], "Three days and three nights."],
        ["What did the people of Nineveh do?", ["They turned from their evil ways", "They chased Jonah out of the city", "They ignored the warning"], "They believed God and turned from evil."],
        ["What did God teach Jonah?", ["God cares about all people", "Fish are dangerous", "Prophets should stay home"], "God has compassion even on Israel's enemies."]] },
    { id: "bb14", t: "The Birth of Jesus", p: "⭐", note: "From Luke 1 and 2 and Matthew 1 and 2", verse: "Luke 2:11", cards: [
      ["😇", "The angel Gabriel came to Mary in the town of Nazareth. He told her she would bear a son by the power of the Holy Spirit. She was to name Him Jesus, and He would be called the Son of God."],
      ["🌾", "The Roman emperor ordered a census, so Joseph and Mary traveled to Bethlehem, the town of David. There Jesus was born. Mary wrapped Him in cloths and laid Him in a manger, because there was no room at the inn."],
      ["🐑", "That night an angel appeared to shepherds in the fields and announced good news of great joy: a Savior had been born, Christ the Lord. They found the baby just as they had been told."],
      ["🌟", "Later, wise men from the east followed a star to find the child. They bowed down and worshiped Him, and gave gifts of gold, frankincense and myrrh."],
      ["📜", "Hundreds of years earlier, the prophet Micah had written that a ruler for Israel would come from Bethlehem."]],
      qs: [["Which angel came to Mary?", ["Gabriel", "Michael", "Raphael"], "The angel Gabriel was sent to Mary."],
        ["Why did Mary and Joseph go to Bethlehem?", ["For a census", "For a wedding", "To escape a famine"], "The emperor had ordered a census."],
        ["Who first heard the news that night?", ["Shepherds", "Kings", "Priests"], "An angel told shepherds in the fields."],
        ["What gifts did the wise men bring?", ["Gold, frankincense and myrrh", "Silver, silk and spices", "Bread, fish and oil"], "They gave gold, frankincense and myrrh."],
        ["Which prophet said a ruler would come from Bethlehem?", ["Micah", "Jonah", "Daniel"], "Micah 5:2 names Bethlehem."]] },
    { id: "bb15", t: "The Sermon on the Mount", p: "⛰️", note: "From Matthew 5 to 7", verse: "Matthew 7:12", cards: [
      ["⛰️", "Jesus went up on a mountainside, sat down, and taught His followers. This teaching, in Matthew chapters 5 to 7, is called the Sermon on the Mount."],
      ["💛", "He began with blessings called the Beatitudes: blessed are the poor in spirit, the meek, the merciful, the pure in heart, the peacemakers."],
      ["🕯️", "Jesus called His followers the salt of the earth and the light of the world. He taught them to love their enemies, to give and pray without showing off, and not to worry, because their Father in heaven knows what they need."],
      ["🙏", "He taught them how to pray, in what we call the Lord's Prayer, which begins, “Our Father.” He gave the Golden Rule: do to others what you would have them do to you."],
      ["🏠", "He ended with a story. Whoever hears His words and does them is like a wise man who built his house on the rock. The storm came, and the house stood."]],
      qs: [["What are the blessings at the start of the sermon called?", ["The Beatitudes", "The Proverbs", "The Commandments"], "They are called the Beatitudes."],
        ["What did Jesus call His followers?", ["Salt and light", "Sand and stone", "Wind and rain"], "The salt of the earth and the light of the world."],
        ["How did Jesus say to treat enemies?", ["Love them", "Avoid them", "Pay them back"], "Jesus said to love your enemies and pray for them."],
        ["What is the Golden Rule?", ["Treat others as you want to be treated", "Always finish whatever you start", "Save more money than you spend"], "Do to others what you would have them do to you."],
        ["Who is like the man who built on the rock?", ["One who hears Jesus' words and does them", "One who owns a strong stone house", "One who has listened to many sermons"], "Hearing and doing His words is building on the rock."]] },
    { id: "bb16", t: "Parables of Jesus", p: "📖", note: "From Luke 10 and 15", verse: "Ephesians 4:32", cards: [
      ["📖", "Jesus often taught with parables: short stories from everyday life that carry a deeper meaning about God and His kingdom."],
      ["🤕", "A man asked, “Who is my neighbor?” Jesus told of a traveler beaten by robbers. A priest and a Levite passed by. But a Samaritan, from a people the Jews looked down on, stopped, bandaged his wounds, and paid for his care."],
      ["🐖", "Jesus also told of a son who demanded his inheritance, left home, and wasted it all. Hungry and feeding pigs, he came to his senses and headed home to ask to be a servant."],
      ["🤗", "While he was still far off, his father saw him, ran to him, and embraced him. He held a feast, because his son who was lost had been found. That is how God welcomes those who turn back to Him."]],
      qs: [["What is a parable?", ["A story with a deeper meaning", "A rule for the temple", "A song of praise"], "A parable is a short story that teaches a deeper truth."],
        ["Who helped the beaten traveler?", ["A Samaritan", "A priest", "A Levite"], "The Samaritan stopped and cared for him."],
        ["According to the story, who is my neighbor?", ["Anyone who needs my help", "Only people from my town", "Only people who are kind to me"], "Jesus showed that a neighbor is anyone in need of mercy."],
        ["What did the lost son decide to do?", ["Go home to his father", "Stay with the pigs", "Find a new country"], "He came to his senses and went home."],
        ["How did the father greet him?", ["He ran and embraced him", "He made him a servant", "He turned him away"], "The father ran to him and held a feast."]] },
    { id: "bb17", t: "Miracles of Jesus", p: "🌊", note: "From Mark 4, John 6 and John 11", verse: "Matthew 19:26", cards: [
      ["✨", "The Gospels record many miracles of Jesus. They showed His compassion, and they were signs of who He is."],
      ["🌊", "When a storm threatened to sink the boat, Jesus rebuked the wind and the waves, and there was a great calm. His disciples asked each other who this could be, that even wind and sea obey Him."],
      ["🍞", "With five barley loaves and two fish from a boy's lunch, Jesus fed more than five thousand people. Twelve baskets of pieces were left over."],
      ["👁️", "He healed the sick: the blind saw, the lame walked, and people with leprosy were made clean. He welcomed people others pushed away."],
      ["🌅", "When His friend Lazarus had been dead four days, Jesus called him out of the tomb, alive. Jesus said, “I am the resurrection and the life.”"]],
      qs: [["What did the miracles show?", ["Who Jesus is, and His compassion", "How a person can become rich", "That storms are not dangerous"], "They were signs of who He is, and they showed His compassion."],
        ["What did Jesus do in the storm?", ["He calmed the wind and waves", "He rowed the boat to shore", "He woke the fishermen"], "He rebuked the wind and the waves, and there was a great calm."],
        ["How many loaves and fish fed the crowd?", ["Five loaves and two fish", "Seven loaves and one fish", "Twelve loaves and five fish"], "Five barley loaves and two fish fed more than five thousand."],
        ["How long had Lazarus been dead?", ["Four days", "One hour", "Forty days"], "Lazarus had been in the tomb four days."],
        ["What did Jesus say about Himself at Lazarus's tomb?", ["I am the resurrection and the life", "I am the bread of life", "I am the good shepherd"], "At the tomb He said, “I am the resurrection and the life.”"]] },
    { id: "bb18", t: "The Cross and the Empty Tomb", p: "✝️", note: "From Luke 22 to 24 and John 19 and 20", verse: "John 3:16", cards: [
      ["🍞", "On the night before He died, Jesus shared the Passover meal with His disciples. He gave them bread and a cup and told them to remember Him. Then He prayed in the garden of Gethsemane."],
      ["⚖️", "Jesus was betrayed by Judas, arrested, and put on trial. The Roman governor, Pontius Pilate, found no guilt in Him but handed Him over to be crucified."],
      ["✝️", "Jesus was nailed to a cross at a place called the Skull. He prayed, “Father, forgive them.” He died, and His body was laid in a rich man's tomb. The Bible teaches that Christ died for our sins."],
      ["🌅", "On the first day of the week, women came to the tomb and found the stone rolled away. Angels told them He had risen. Mary Magdalene saw Jesus alive."],
      ["🙌", "Over forty days the risen Jesus appeared to His disciples and to more than five hundred people. He ate with them and showed them His hands and His side."]],
      qs: [["What meal did Jesus share before He died?", ["The Passover", "A wedding feast", "A harvest supper"], "It was the Passover meal."],
        ["Who was the Roman governor at the trial?", ["Pontius Pilate", "Herod the Great", "Caesar Augustus"], "Pontius Pilate was the governor."],
        ["What did Jesus pray on the cross?", ["Father, forgive them", "Send fire from heaven", "Take Me down from here"], "He prayed for those who crucified Him."],
        ["Why did Christ die, according to the Bible?", ["For our sins", "By accident", "For breaking Roman law"], "As 1 Corinthians 15 says, Christ died for our sins."],
        ["What did the women find at the tomb?", ["The stone rolled away", "Soldiers asleep inside", "The door still sealed"], "The stone was rolled away, and angels said He had risen."]],
      order: { q: "Tap these events in order.", items: ["The Last Supper", "The trial before Pilate", "The crucifixion", "The empty tomb", "Jesus appears to His disciples"], why: "He died, was buried, and rose again on the third day." } },
    { id: "bb19", t: "The Church Begins", p: "🔥", note: "From Matthew 28 and Acts 1 and 2", verse: "Acts 1:8", cards: [
      ["☁️", "Before He returned to heaven, Jesus told His followers to make disciples of all nations, and He promised to be with them always. Then He was taken up, and a cloud hid Him from their sight."],
      ["🔥", "Soon after, on the day of Pentecost, the believers were together in Jerusalem. A sound like a rushing wind filled the house, and what looked like tongues of fire rested on each of them. They were filled with the Holy Spirit."],
      ["🗣️", "They began to speak in other languages, and visitors from many nations heard about God's wonders in their own tongues. Peter stood up and preached about Jesus."],
      ["⛪", "About three thousand people believed and were baptized that day. The believers devoted themselves to the apostles' teaching, to fellowship, to breaking bread and to prayer. This was the beginning of the church."]],
      qs: [["What did Jesus tell His followers to do?", ["Make disciples of all nations", "Stay hidden in Jerusalem", "Build a new temple"], "He sent them to make disciples of all nations."],
        ["On what day did the Holy Spirit come?", ["Pentecost", "Passover", "The Sabbath"], "The Spirit came on the day of Pentecost."],
        ["What did the visitors hear?", ["God's wonders in their own languages", "A new set of laws from Rome", "Songs they could not understand"], "Each one heard in his own language."],
        ["Who preached to the crowd?", ["Peter", "Paul", "John the Baptist"], "Peter stood up and preached."],
        ["About how many believed that day?", ["Three thousand", "Twelve", "Five hundred"], "About three thousand were added that day."]] },
    { id: "bb20", t: "Paul: Enemy to Apostle", p: "✉️", note: "From Acts 9 and Acts 13 to 28", verse: "Philippians 4:13", cards: [
      ["⛓️", "Saul was a Pharisee who believed the followers of Jesus were wrong, and he set out to arrest them. He was on his way to Damascus to find more."],
      ["⚡", "Suddenly a light from heaven flashed around him. He fell to the ground and heard a voice: “Saul, Saul, why do you persecute Me?” It was Jesus. Saul was blind for three days."],
      ["👁️", "God sent a believer named Ananias to him. Saul's sight returned, and he was baptized. The man who had hunted Christians began to preach that Jesus is the Son of God."],
      ["⛵", "Saul, also called Paul, made long journeys across the Roman world, starting churches. He was beaten, shipwrecked and put in prison. Thirteen letters that bear his name are in the New Testament."]],
      qs: [["What was Saul doing before he met Jesus?", ["Arresting followers of Jesus", "Fishing on the Sea of Galilee", "Collecting taxes for Rome"], "He set out to arrest the followers of Jesus."],
        ["What happened on the road to Damascus?", ["A light flashed and Jesus spoke", "His horse ran away from him", "A storm sank his ship"], "A light flashed, and Jesus spoke to him."],
        ["Who did God send to help Saul?", ["Ananias", "Barnabas", "Timothy"], "God sent Ananias."],
        ["What is Saul's other name?", ["Paul", "Peter", "Silas"], "Saul is also called Paul."],
        ["What did Paul write that we still read?", ["Letters to the churches", "The four Gospels", "The book of Psalms"], "His letters to the churches are in the New Testament."]] },
    { id: "bb21", t: "How the Bible Fits Together", p: "📚", note: "A map of the whole Bible", verse: "Psalm 119:105", cards: [
      ["📚", "The Bible is a library in one book, written by many authors over more than a thousand years. Most Protestant Bibles have sixty-six books. Catholic and Orthodox Bibles include some more Old Testament books."],
      ["📜", "The Old Testament begins with the five books of the Law, Genesis through Deuteronomy. Then come books of history, books of poetry such as Psalms and Proverbs, and the prophets."],
      ["✝️", "The New Testament has twenty-seven books. The four Gospels, Matthew, Mark, Luke and John, tell the life of Jesus. Acts tells how the church began. Then come letters to churches, and last, Revelation."],
      ["🔎", "A reference such as John 3:16 tells you where to look: the book is John, the chapter is 3, and the verse is 16."],
      ["💡", "The whole Bible tells one story: God made the world, people turned away, and God sent a Savior to bring them back."]],
      qs: [["What are the two main parts of the Bible?", ["The Old and New Testaments", "The Law and the Psalms", "The Gospels and the Letters"], "The Bible has an Old Testament and a New Testament."],
        ["How many books are in the New Testament?", ["Twenty-seven", "Thirty-nine", "Twelve"], "The New Testament has twenty-seven books."],
        ["Which books tell the life of Jesus?", ["The four Gospels", "The books of the Law", "The Psalms"], "Matthew, Mark, Luke and John are the Gospels."],
        ["In the reference John 3:16, what is the 3?", ["The chapter", "The verse", "The page"], "The book is John, the chapter is 3, and the verse is 16."],
        ["What is the first book of the Bible?", ["Genesis", "Matthew", "Psalms"], "Genesis is the first book."]],
      order: { q: "Tap these books in the order they come in the Bible.", items: ["Genesis", "Exodus", "Psalms", "Matthew", "Acts", "Revelation"], why: "Genesis comes first and Revelation comes last." } },
  ];

  const tr = function () { const s = RR.platform && RR.platform.S && RR.platform.S.settings; return s && s.bible === "KJV" ? "KJV" : "BSB"; };
  const verseStep = function (ref, echo, level, lead) {
    const V = RR.bibleVerses, t = tr();
    let text = V[t][ref];
    if (V.part[ref]) text = text.charAt(0).toUpperCase() + text.slice(1);
    return { t: "verse", ref: (V.part[ref] ? "from " : "") + ref, tr: t, text: text, echo: echo, level: level, key: "v:" + ref, vref: ref, lead: lead };
  };
  const def = SUB.addContent({
    id: "bible", name: "Bible", icon: "✝️", lessons: { little: little, big: big },
    about: little.length + " stories for little learners and " + big.length + " lessons for readers, from Genesis to Acts. Stories are retold close to the text and name their chapters. Memory verses are quoted exactly from the Berean Standard Bible or the King James Version, and a verse comes back with more words missing each time until it is known by heart.",
    extra: function (r, l, st, again) {
      if (!l.verse || !RR.bibleVerses) return [];
      if (def.bandOf(r) === "little") return [verseStep(l.verse, true, 1, "A verse to say")];
      const out = [], last = st.vlast;
      if (last && last !== l.verse && RR.bibleVerses.BSB[last] && (st.verses[last] || 0) < 4) out.push(verseStep(last, false, 1 + (st.verses[last] || 0), "Last time's verse, with more words missing"));
      out.push(verseStep(l.verse, false, 1 + (st.verses[l.verse] || 0), "Memory verse"));
      return out;
    },
    onFinish: function (r, plan, res, now, st) {
      plan.steps.forEach(function (s, i) { if (s.t === "verse" && res[i]) { st.verses[s.vref] = (st.verses[s.vref] || 0) + 1; } });
      const l = def.find(plan.lesson);
      if (l && l.verse) st.vlast = l.verse;
    },
  });
  /* Grown-ups choose which translation the memory verses use. */
  def.grown = function (redraw) {
    const P = RR.platform, el = P.el, S = P.S, V = RR.bibleVerses;
    const sel = el("select", {}, ["BSB", "KJV"].map(function (k) { return el("option", { value: k, text: V.names[k], selected: tr() === k }); }));
    sel.addEventListener("change", function () { S.settings.bible = sel.value; P.saveSettings(); });
    return el("section", { class: "card" }, [
      el("h3", { text: "✝️ Bible: which translation for memory verses" }),
      el("p", { text: "Stories are retold in plain words. Memory verses are quoted word for word from the translation chosen here. Both are in the public domain." }),
      el("label", { class: "field" }, ["Translation ", sel]),
      el("p", { class: "muted small", text: "Berean Standard Bible: modern English (2016 to 2023). King James Version: the classic wording of 1611 and 1769." }),
    ]);
  };
})();
