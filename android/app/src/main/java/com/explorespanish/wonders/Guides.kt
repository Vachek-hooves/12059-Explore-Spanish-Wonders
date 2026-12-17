package com.explorespanish.wonders

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp

@Composable fun PlaceTile(place: Place, vm: TravelViewModel, onOpen: (String) -> Unit) {
    Tile { Row(horizontalArrangement = Arrangement.spacedBy(14.dp)) {
        Artwork(place.image, Modifier.size(105.dp, 135.dp).clickable { onOpen("place/${place.id}") })
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(5.dp)) {
            Label(place.category)
            Text(place.title, style = MaterialTheme.typography.titleLarge, color = Navy, modifier = Modifier.clickable { onOpen("place/${place.id}") })
            Text(place.location, color = Muted)
            Row { TextButton(onClick = { vm.toggleSaved(place.id) }) { Text(if (vm.saved(place.id)) "Saved ✓" else "Save") }; TextButton(onClick = { onOpen("place/${place.id}") }) { Text("Read") } }
        }
    } }
}

@Composable fun DiscoverScreen(vm: TravelViewModel, onOpen: (String) -> Unit) {
    var query by remember { mutableStateOf("") }; var tab by remember { mutableStateOf("Discover") }; var category by remember { mutableStateOf("All") }
    val list = vm.data.places.filter { (tab != "Saved" || vm.saved(it.id)) && (tab == "Saved" || category == "All" || it.category == category) && (it.title + it.location).contains(query, true) }
    Page {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) { Column { Label("Hola, traveler"); Heading("Where will Spain take you?") }; TextButton(onClick = { onOpen("settings") }) { Text("Settings") } }
        Action("Explore regional culture, phrases and quiz", { onOpen("atlas") }, true)
        Search(query, { query = it }, "Search a place, city or region")
        Chips(listOf("Discover", "Saved"), tab) { tab = it }
        if (tab == "Discover") Chips(listOf("All") + vm.data.places.map { it.category }.distinct(), category) { category = it }
        if (list.isEmpty()) Empty(if (tab == "Saved") "Nothing saved yet. Save a destination to build your itinerary." else "No places found.")
        list.forEach { PlaceTile(it, vm, onOpen) }
    }
}

@Composable fun FactsScreen(vm: TravelViewModel, onOpen: (String) -> Unit) {
    var query by remember { mutableStateOf("") }; var zone by remember { mutableStateOf("All") }
    val list = vm.data.places.mapNotNull { p -> val start = p.body.indexOf("Did you know"); if (start < 0) null else { val end = p.body.withIndex().firstOrNull { it.index > start && it.value in listOf("Cultural highlights", "Visitor information", "Travel tips") }?.index ?: p.body.size; p to p.body.subList(start + 1, end) } }.filter { (zone == "All" || vm.data.regions.find { r -> it.first.location.contains(r.match) }?.zone == zone) && (it.first.title + it.first.location + it.second.joinToString()).contains(query, true) }
    Page {
        Label("The curiosity collection"); Heading("Small facts. Wonderful Spain."); Body("Stories behind Spain's remarkable places. All facts are available offline.")
        Search(query, { query = it }, "Search places or facts")
        Chips(listOf("All") + vm.data.regions.map { it.zone }.distinct(), zone) { zone = it }
        if (list.isEmpty()) Empty("No facts found.")
        list.forEach { (place, facts) -> Tile { Artwork(place.image, Modifier.fillMaxWidth().height(180.dp)); Heading(place.title, true); Label(place.location); facts.forEach { Body("• $it") }; Action("Discover this place", { onOpen("place/${place.id}") }, true) } }
    }
}

@Composable fun PlaceDetail(vm: TravelViewModel, id: String, back: () -> Unit, onOpen: (String) -> Unit) {
    val place = vm.data.places.find { it.id == id }
    if (place == null) { Page { Back(back); Empty("Place not found") }; return }
    val context = LocalContext.current
    val region = vm.data.regions.find { place.location.contains(it.match) }
    Page {
        Back(back); Artwork(place.image, Modifier.fillMaxWidth().height(290.dp)); Label(place.category); Heading(place.title); Body(place.location)
        Row { Action(if (vm.saved(id)) "Saved ✓" else "Save place", { vm.toggleSaved(id) }, true); Spacer(Modifier.width(8.dp)); Action("Share", { share(context, place.title, "${place.title}\n${place.location}\nhttps://www.google.com/maps/search/?api=1&query=${place.latitude},${place.longitude}") }, true) }
        BodyLines(place.body)
        Action("Open in maps", { openUrl(context, "https://www.google.com/maps/search/?api=1&query=${place.latitude},${place.longitude}") }, true)
        if (region != null) Action("Explore ${region.name}", { onOpen("region/${region.id}") }, true)
    }
}

@Composable fun JournalScreen(vm: TravelViewModel, onOpen: (String) -> Unit) {
    var query by remember { mutableStateOf("") }; var category by remember { mutableStateOf("All") }
    val list = vm.data.articles.filter { (category == "All" || category == it.category) && (it.title + it.body.joinToString()).contains(query, true) }
    Page { Label("The Spain Journal"); Heading("Know before you go."); Search(query, { query = it }, "Search articles"); Chips(listOf("All") + vm.data.articles.map { it.category }.distinct(), category) { category = it }; if (list.isEmpty()) Empty("No articles found."); list.forEach { article -> Tile(Modifier.clickable { onOpen("article/${article.id}") }) { Label(article.category); Heading(article.title, true); Text(article.body.first(), maxLines = 3, overflow = TextOverflow.Ellipsis, color = Muted); Label("Read the story →") } } }
}

@Composable fun ArticleDetail(vm: TravelViewModel, id: String, back: () -> Unit) {
    val article = vm.data.articles.find { it.id == id }; val context = LocalContext.current
    Page { Back(back); if (article == null) Empty("Article not found") else { Label(article.category); Heading(article.title); Action("Share article", { share(context, article.title, "${article.title}\n\n${article.body.joinToString("\n\n")}") }, true); BodyLines(article.body) } }
}

@Composable fun SettingsScreen(vm: TravelViewModel, back: () -> Unit) {
    val context = LocalContext.current
    Page { Back(back); Heading("Settings"); Artwork("spain-app-icon", Modifier.size(90.dp)); Body("Explore Spanish Wonders"); Tile { Heading("Made for your journey", true); Body("Discover 28 Spanish destinations, read 24 travel stories, and create your own memories with 28 photo challenges."); Body("Your saved places, learning progress, calculator inputs and photos stay on this device. Personal data is not uploaded to a server.") }; Tile { Heading("Your collection", true); Body("Saved destinations: ${vm.state.value?.optJSONArray("saved")?.length() ?: 0}"); Body("Regional guides explored: ${vm.state.value?.optJSONObject("atlas")?.optJSONArray("readRegions")?.length() ?: 0}"); Action("Export my travel notes", { val state = vm.state.value ?: return@Action; val notes = org.json.JSONObject().put("saved", state.optJSONArray("saved")).put("learning", state.optJSONObject("atlas")).put("archivedMarkers", state.optJSONArray("legacyMarkers")).put("plans", state.optJSONObject("drafts")); share(context, "My Spanish journey", notes.toString(2)) }, true) }; Action("Show introduction again", { vm.setOnboarded(false) }, true) }
}
