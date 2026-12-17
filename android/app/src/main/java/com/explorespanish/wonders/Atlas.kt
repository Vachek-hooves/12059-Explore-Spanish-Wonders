package com.explorespanish.wonders

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp

@Composable fun AtlasScreen(vm: TravelViewModel, back: () -> Unit, open: (String) -> Unit) {
    var tab by remember { mutableStateOf("Regions") }; var query by remember { mutableStateOf("") }; var category by remember { mutableStateOf("All") }
    Page { Back(back); Label("The culture collection"); Heading("Get to know the real Spain."); Body("Explore regional stories, learn useful phrases and test what you discover.")
        Chips(listOf("Regions", "Phrasebook", "Quiz"), tab) { tab = it; query = ""; category = "All" }
        if (tab == "Regions") {
            Search(query, { query = it }, "Search regions, food or culture")
            Chips(listOf("All", "Saved") + vm.data.regions.map { it.zone }.distinct(), category) { category = it }
            val list = vm.data.regions.filter { (category == "All" || (category == "Saved" && vm.atlasContains("savedRegions", it.id)) || it.zone == category) && (it.name + it.intro + it.tagline + it.sections.joinToString { section -> section.second }).contains(query, true) }
            if (list.isEmpty()) Empty("No regions found.")
            list.forEach { region -> Tile { Artwork(region.image, Modifier.fillMaxWidth().height(190.dp)); Label(region.zone); Heading(region.name, true); Body(region.tagline); Row { Action("Explore", { open("region/${region.id}") }); Spacer(Modifier.width(8.dp)); Action(if (vm.atlasContains("savedRegions", region.id)) "Saved ✓" else "Save", { vm.toggleAtlas("savedRegions", region.id) }, true) } } }
        } else if (tab == "Phrasebook") {
            Phrasebook(vm)
        } else Quiz(vm, open)
    }
}

@Composable private fun Phrasebook(vm: TravelViewModel) {
    var query by remember { mutableStateOf("") }; var category by remember { mutableStateOf("All") }; var revealed by remember { mutableStateOf(setOf<String>()) }
    Heading("A little Spanish goes a long way.", true); Body("Reveal a translation, then save phrases you want to practise.")
    Search(query, { query = it }, "Search Spanish or English")
    Chips(listOf("All", "Saved") + vm.data.phrases.map { it.category }.distinct(), category) { category = it }
    val list = vm.data.phrases.filter { (category == "All" || (category == "Saved" && vm.atlasContains("savedPhrases", it.id)) || it.category == category) && (it.spanish + it.english + it.note).contains(query, true) }
    if (list.isEmpty()) Empty("No phrases found.")
    list.forEach { phrase -> Tile { Label(phrase.category); Heading(phrase.spanish, true); if (phrase.id in revealed) { Body(phrase.english); Body(phrase.note) }; Row { Action(if (phrase.id in revealed) "Hide translation" else "Reveal translation", { revealed = if (phrase.id in revealed) revealed - phrase.id else revealed + phrase.id }, true); Spacer(Modifier.width(8.dp)); Action(if (vm.atlasContains("savedPhrases", phrase.id)) "Saved ✓" else "Save", { vm.toggleAtlas("savedPhrases", phrase.id) }, true) } } }
}

@Composable private fun Quiz(vm: TravelViewModel, open: (String) -> Unit) {
    var index by remember { mutableIntStateOf(vm.data.quiz.indexOfFirst { vm.answer(it.id) < 0 }.coerceAtLeast(0)) }
    var review by remember { mutableStateOf(false) }; var confirm by remember { mutableStateOf(false) }
    val answered = vm.data.quiz.count { vm.answer(it.id) >= 0 }; val score = vm.data.quiz.count { vm.answer(it.id) == it.correct }
    Heading("How well do you know Spain?", true); Body("Answers save automatically so you can return later.")
    if (answered == vm.data.quiz.size && !review) { Tile { Heading("$score / ${vm.data.quiz.size}"); Body("Journey complete. Review your answers or start again."); Action("Review my answers", { review = true; index = 0 }); Action("Start again", { confirm = true }, true) } }
    else { val question = vm.data.quiz[index]; val selected = vm.answer(question.id)
        Label("Question ${index + 1} of ${vm.data.quiz.size} · $score correct")
        Tile { Heading(question.question, true); question.options.forEachIndexed { i, option -> Action("${('A' + i)}. $option${if (selected >= 0 && i == question.correct) " ✓" else if (selected == i) " ×" else ""}", { vm.setAnswer(question.id, i) }, true, selected < 0) }; if (selected >= 0) { Body(question.explanation); Action("Explore this region", { open("region/${question.regionId}") }, true) } }
        Row { Action("Previous", { index-- }, true, index > 0); Spacer(Modifier.width(8.dp)); Action(if (index == vm.data.quiz.lastIndex) "See results" else "Next", { if (index < vm.data.quiz.lastIndex) index++ else { review = false; index = vm.data.quiz.indexOfFirst { vm.answer(it.id) < 0 }.coerceAtLeast(0) } }, enabled = selected >= 0) }
        if (answered > 0) Action("Restart quiz", { confirm = true }, true)
    }
    if (confirm) Confirm("Start a new quiz?", "This resets answers. Saved guides and phrases remain.", { confirm = false }) { vm.resetAnswers(); index = 0; review = false; confirm = false }
}

@Composable fun RegionDetail(vm: TravelViewModel, id: String, back: () -> Unit, open: (String) -> Unit) {
    val region = vm.data.regions.find { it.id == id }; val context = LocalContext.current
    Page { Back(back); if (region == null) Empty("Region not found") else { Artwork(region.image, Modifier.fillMaxWidth().height(270.dp)); Label(region.zone); Heading(region.name); Body(region.tagline); Body(region.intro); region.sections.forEach { (title, text) -> Tile { Heading(title, true); Body(text) } }; Action(if (vm.atlasContains("readRegions", id)) "Explored ✓ · mark as unread" else "Mark this region as explored", { vm.toggleAtlas("readRegions", id) }); Heading("See the stories in real places", true); vm.data.places.filter { it.location.contains(region.match) }.forEach { PlaceTile(it, vm, open) }; Action("Read official regional guide ↗", { openUrl(context, region.source) }, true) } }
}
