package com.explorespanish.wonders

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Explore
import androidx.compose.material.icons.filled.WbSunny
import androidx.compose.material.icons.filled.Calculate
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.PhotoCamera
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable fun Page(content: @Composable ColumnScope.() -> Unit) = Column(Modifier.fillMaxSize().background(Cream).verticalScroll(rememberScrollState()).padding(horizontal = 20.dp, vertical = 22.dp), verticalArrangement = Arrangement.spacedBy(14.dp), content = content)
@Composable fun Heading(text: String, small: Boolean = false) = Text(text, color = Navy, fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold, fontSize = if (small) 25.sp else 34.sp, lineHeight = if (small) 30.sp else 40.sp)
@Composable fun Label(text: String, color: Color = Teal) = Text(text.uppercase(), color = color, fontWeight = FontWeight.Bold, fontSize = 11.sp, letterSpacing = 1.sp)
@Composable fun Body(text: String) = Text(text, color = Navy, fontSize = 15.sp, lineHeight = 22.sp)
@Composable fun Tile(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) = Column(modifier.fillMaxWidth().clip(RoundedCornerShape(24.dp)).background(Color.White).padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp), content = content)
@Composable fun Search(value: String, onChange: (String) -> Unit, hint: String) = OutlinedTextField(value, onChange, Modifier.fillMaxWidth(), placeholder = { Text(hint) }, singleLine = true, shape = RoundedCornerShape(18.dp))
@Composable fun Chips(options: List<String>, selected: String, onSelect: (String) -> Unit) = Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(7.dp)) { options.forEach { FilterChip(selected = selected == it, onClick = { onSelect(it) }, label = { Text(it) }) } }
@Composable fun Action(text: String, onClick: () -> Unit, secondary: Boolean = false, enabled: Boolean = true) { if (secondary) OutlinedButton(onClick, enabled = enabled) { Text(text) } else Button(onClick, enabled = enabled) { Text(text) } }
@Composable fun Back(onClick: () -> Unit) = TextButton(onClick) { Text("‹  Back") }
@Composable fun Artwork(name: String, modifier: Modifier = Modifier) { val context = LocalContext.current; val id = remember(name) { context.resources.getIdentifier(name.replace('-', '_'), "drawable", context.packageName) }; if (id != 0) Image(androidx.compose.ui.res.painterResource(id), null, modifier.clip(RoundedCornerShape(22.dp)), contentScale = ContentScale.Crop) }
@Composable fun Empty(text: String) = Tile { Body(text) }
@Composable fun BodyLines(lines: List<String>) { lines.forEach { line -> if (line.length < 55 && !line.endsWith('.')) Heading(line, true) else Body(line) } }
@Composable fun Confirm(title: String, text: String, onDismiss: () -> Unit, onConfirm: () -> Unit) = AlertDialog(onDismissRequest = onDismiss, title = { Text(title) }, text = { Text(text) }, confirmButton = { TextButton(onClick = onConfirm) { Text("Delete") } }, dismissButton = { TextButton(onClick = onDismiss) { Text("Cancel") } })

@Composable fun OnboardingScreen(vm: TravelViewModel) {
    var page by remember { mutableIntStateOf(0) }
    val names = listOf("Barcelona", "Granada", "Seville")
    val images = listOf("onboarding-barcelona", "onboarding-granada", "onboarding-seville")
    Page {
        Spacer(Modifier.height(22.dp))
        Artwork(images[page], Modifier.fillMaxWidth().height(340.dp))
        Label("Explore Spanish Wonders")
        Heading(if (page == 0) "Discover a different side of Spain" else if (page == 1) "Collect stories along the way" else "Plan your next adventure")
        Body("Discover destinations, regional culture, useful travel tools and photo challenges. Your guide is ready even when you are offline.")
        Text("${page + 1} / 3", color = Muted)
        Action(if (page == 2) "Start exploring" else "Continue", { if (page == 2) vm.setOnboarded(true) else page++ })
        if (page < 2) TextButton(onClick = { vm.setOnboarded(true) }) { Text("Skip") }
    }
}

@Composable fun MainTabs(vm: TravelViewModel, onOpen: (String) -> Unit) {
    var tab by rememberSaveable { mutableStateOf("Discover") }
    val tabs = listOf("Discover", "Facts", "Planner", "Journal", "Challenges")
    val icons = listOf(Icons.Default.Explore, Icons.Default.WbSunny, Icons.Default.Calculate, Icons.Default.MenuBook, Icons.Default.PhotoCamera)
    Scaffold(containerColor = Cream, bottomBar = { Surface(shadowElevation = 8.dp, shape = RoundedCornerShape(32.dp), modifier = Modifier.navigationBarsPadding().padding(10.dp)) { Row(Modifier.fillMaxWidth().padding(5.dp), horizontalArrangement = Arrangement.SpaceEvenly) { tabs.forEachIndexed { index, name -> Box(Modifier.weight(1f).clip(RoundedCornerShape(24.dp)).background(if (tab == name) Coral else Color.Transparent).clickable { tab = name }.padding(vertical = 14.dp), contentAlignment = Alignment.Center) { Icon(icons[index], contentDescription = name, tint = if (tab == name) Color.White else Navy) } } } } }) { padding ->
        Box(Modifier.padding(padding)) { when (tab) {
            "Discover" -> DiscoverScreen(vm, onOpen)
            "Facts" -> FactsScreen(vm, onOpen)
            "Planner" -> PlannerScreen(onOpen)
            "Journal" -> JournalScreen(vm, onOpen)
            else -> ChallengesScreen(vm, onOpen)
        } }
    }
}
