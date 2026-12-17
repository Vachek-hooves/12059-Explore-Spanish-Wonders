package com.explorespanish.wonders

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.ui.unit.dp
import org.json.JSONObject
import org.json.JSONArray
import java.util.Locale
import kotlin.math.roundToInt

private val tools = listOf(Triple("budget", "Trip Budget", "Total cost, per-person share and category split"), Triple("fuel", "Fuel Cost", "Litres and euros for your road trip"), Triple("time", "Travel Time", "Driving, stops and total journey time"), Triple("split", "Group Split", "Fair shares of shared costs among friends"))
private val fields = mapOf(
    "budget" to listOf("people" to "Travelers", "days" to "Travel days", "stay" to "Accommodation per night (€)", "food" to "Food per person per day (€)", "transport" to "Transport per person per day (€)", "activities" to "Activities total (€)", "other" to "Additional expenses optional (€)"),
    "fuel" to listOf("distance" to "Travel distance (km)", "consumption" to "Fuel consumption (L / 100 km)", "price" to "Fuel price (€ / L)", "people" to "Passengers including driver"),
    "time" to listOf("distance" to "Distance (km)", "speed" to "Average speed (km/h)", "stops" to "Planned stops", "duration" to "Average stop duration (min)"),
    "split" to listOf("shared" to "Total shared expenses (€)", "people" to "Participants")
)

@Composable fun PlannerScreen(open: (String) -> Unit) { Page { Label("Travel planner"); Heading("Calculate your trip"); Body("Four useful tools to plan costs before you go. All amounts in EUR (€)."); tools.forEach { (kind, title, description) -> Tile { Heading(title, true); Body(description); Action("Open calculator", { open("calculator/$kind") }) } }; Tile { Body("Your latest inputs are saved on this device.") } } }

private fun number(values: JSONObject, key: String, optional: Boolean = false): Double {
    val text = values.optString(key).trim().replace(',', '.')
    if (optional && text.isEmpty()) return 0.0
    val n = text.toDoubleOrNull()
    require(n != null && n.isFinite() && n >= 0) { "Enter a valid positive number in every required field." }
    return n
}
private fun integer(values: JSONObject, key: String): Int { val n = number(values, key); require(n % 1.0 == 0.0 && n in 1.0..10000.0) { "People and days must be whole numbers between 1 and 10,000." }; return n.toInt() }
private fun money(n: Double) = "€" + String.format(Locale.US, "%,.2f", n)
private fun duration(n: Double): String { val m = n.roundToInt(); return "${m / 60}h ${String.format(Locale.US, "%02d", m % 60)}m" }
private fun extras(values: JSONObject): JSONArray = try { JSONArray(values.optString("extras", "[]")) } catch (_: Exception) { JSONArray() }

private fun calculate(kind: String, values: JSONObject): List<Pair<String,String>> = when(kind) {
    "budget" -> { val people = integer(values,"people"); val days = integer(values,"days"); val parts = listOf("Stay" to number(values,"stay") * (days - 1).coerceAtLeast(0), "Food" to number(values,"food") * people * days, "Transport" to number(values,"transport") * people * days, "Activities" to number(values,"activities"), "Other" to number(values,"other", true)); val total = parts.sumOf { it.second }; listOf("Total" to money(total), "Per person" to money(total / people), "Average per day" to money(total / days)) + parts.map { it.first to money(it.second) } }
    "fuel" -> { val distance = number(values,"distance") * if (values.optString("round") == "yes") 2 else 1; val litres = distance * number(values,"consumption") / 100; val total = litres * number(values,"price"); listOf("Total" to money(total), "Fuel required" to String.format(Locale.US, "%.2f L", litres), "Per passenger" to money(total / integer(values,"people")), "Total distance" to "$distance km") }
    "time" -> { val speed = number(values,"speed"); val stops = number(values,"stops"); require(speed > 0 && stops % 1.0 == 0.0) { "Speed must be greater than zero and stops must be a whole number." }; val driving = number(values,"distance") / speed * 60; val stopping = stops * number(values,"duration"); listOf("Total journey time" to duration(driving + stopping), "Driving time" to duration(driving), "Stop time" to duration(stopping)) }
    "split" -> { val people = integer(values,"people"); require(people <= 100) { "Use up to 100 participants." }; val shared = number(values,"shared"); val cents = IntArray(people); fun allocate(amount: Double, members: List<Int>) { val rounded = (amount * 100).roundToInt(); val base = rounded / members.size; val remainder = rounded % members.size; members.forEachIndexed { index, member -> cents[member] += base + if (index < remainder) 1 else 0 } }; allocate(shared, (0 until people).toList()); val extra = extras(values); (0 until extra.length()).forEach { index -> val item = extra.getJSONObject(index); val members = item.getJSONArray("members").let { a -> (0 until a.length()).map { a.getInt(it) } }; require(item.optString("name").isNotBlank() && members.isNotEmpty() && members.distinct().size == members.size && members.all { it in 0 until people }) { "Name each extra cost and select its participants." }; allocate(number(item,"amount"), members) }; listOf("Total" to money(cents.sum() / 100.0), "Equal base share" to money(shared / people)) + (0 until people).map { i -> (values.optString("name$i").ifBlank { "Traveler ${i+1}" }) to money(cents[i] / 100.0) } }
    else -> emptyList()
}

@Composable fun CalculatorScreen(vm: TravelViewModel, kind: String, back: () -> Unit) {
    val tool = tools.find { it.first == kind }; val form = fields[kind]
    var values by remember(kind) { mutableStateOf(JSONObject(vm.draft(kind).toString())) }; var result by remember(kind) { mutableStateOf<List<Pair<String,String>>?>(null) }; var error by remember { mutableStateOf<String?>(null) }
    fun saveExtra(changed: JSONArray) { values = JSONObject(values.toString()).put("extras", changed.toString()); vm.setDraft(kind, values) }
    Page { Back(back); if (tool == null || form == null) { Empty("Calculator not found") } else {
        Label("Travel planner"); Heading(tool.second); Body(tool.third)
        if (result == null) {
            if (kind == "fuel") Chips(listOf("One way", "Round trip"), if (values.optString("round") == "yes") "Round trip" else "One way") { values = JSONObject(values.toString()).put("round", if (it == "Round trip") "yes" else "no"); vm.setDraft(kind, values) }
            form.forEach { (key, label) -> OutlinedTextField(values.optString(key), { text -> values = JSONObject(values.toString()).put(key, text); vm.setDraft(kind, values) }, Modifier.fillMaxWidth(), label = { Text(label) }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal), singleLine = true) }
            if (kind == "budget") Body("Accommodation is per room for travel days minus one night. Enter 0 for costs that do not apply.")
            if (kind == "split") { val count = values.optString("people").toIntOrNull()?.coerceIn(0,100) ?: 0; (0 until count).forEach { i -> OutlinedTextField(values.optString("name$i"), { text -> values = JSONObject(values.toString()).put("name$i", text); vm.setDraft(kind, values) }, Modifier.fillMaxWidth(), label = { Text("Traveler ${i+1} name (optional)") }) }; Heading("Additional shared costs", true); val extra = extras(values); (0 until extra.length()).forEach { index -> val item = extra.getJSONObject(index); Tile { Label("Extra cost ${index+1}"); OutlinedTextField(item.optString("name"), { text -> val changed = JSONArray(extra.toString()); changed.getJSONObject(index).put("name", text); saveExtra(changed) }, label = { Text("Cost name") }); OutlinedTextField(item.optString("amount"), { text -> val changed = JSONArray(extra.toString()); changed.getJSONObject(index).put("amount", text); saveExtra(changed) }, label = { Text("Amount (€)") }); Body("Select who shares this cost:"); val members = item.getJSONArray("members"); (0 until count).forEach { person -> val selected = (0 until members.length()).any { members.getInt(it) == person }; FilterChip(selected, onClick = { val changed = JSONArray(extra.toString()); val current = changed.getJSONObject(index); val list = (0 until members.length()).map { members.getInt(it) }; current.put("members", JSONArray(if (selected) list - person else list + person)); saveExtra(changed) }, label = { Text(values.optString("name$person").ifBlank { "Traveler ${person+1}" }) }) }; Action("Remove cost", { val changed = JSONArray(); (0 until extra.length()).filter { it != index }.forEach { changed.put(extra.getJSONObject(it)) }; saveExtra(changed) }, true) } }; Action("Add a shared cost", { val changed = JSONArray(extra.toString()); changed.put(JSONObject().put("name", "").put("amount", "").put("members", JSONArray())); saveExtra(changed) }, true) }
            Action("Calculate", { try { result = calculate(kind, values) } catch (e: Exception) { error = e.message } })
        } else { Tile { result.orEmpty().forEach { (label, value) -> Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) { Text(label); Text(value, color = Navy) } } }; Row { Action("Reset", { values = JSONObject(); vm.setDraft(kind, values); result = null }, true); Spacer(Modifier.width(8.dp)); Action("Recalculate", { result = null }) } }
    } }
    if (error != null) AlertDialog(onDismissRequest = { error = null }, title = { Text("Check your inputs") }, text = { Text(error.orEmpty()) }, confirmButton = { TextButton(onClick = { error = null }) { Text("OK") } })
}
