package com.explorespanish.wonders

import android.graphics.BitmapFactory
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.core.content.FileProvider
import org.json.JSONArray
import java.io.File
import java.time.Instant
import java.util.UUID

private fun photoDir(context: android.content.Context) = File(context.filesDir, "challenge-photos").apply { mkdirs() }
private fun newPhoto(context: android.content.Context) = File(photoDir(context), "${UUID.randomUUID()}.jpg")

@Composable private fun Photo(name: String, modifier: Modifier = Modifier) {
    val context = LocalContext.current
    val bitmap = remember(name) { BitmapFactory.decodeFile(File(photoDir(context), name).path, BitmapFactory.Options().apply { inSampleSize = 4 })?.asImageBitmap() }
    if (bitmap != null) Image(bitmap, null, modifier, contentScale = ContentScale.Crop) else Text("Photo unavailable", modifier)
}

@Composable fun ChallengesScreen(vm: TravelViewModel, open: (String) -> Unit) {
    var category by remember { mutableStateOf("All") }
    val complete = vm.data.challenges.count { vm.progress(it.id).optString("completed").isNotBlank() }
    val active = vm.data.challenges.count { vm.progress(it.id).optJSONArray("photos")?.length() ?: 0 > 0 && vm.progress(it.id).optString("completed").isBlank() }
    Page { Label("Photo challenges"); Heading("Chase the perfect shot"); Body("$complete / ${vm.data.challenges.size} completed · $active active")
        Action("Completed challenges · Gallery", { open("gallery") }, true)
        Action("Surprise me", { open("challenge/${vm.data.challenges.filter { vm.progress(it.id).optString("completed").isBlank() }.ifEmpty { vm.data.challenges }.random().id}") })
        Chips(listOf("All") + vm.data.challenges.map { it.category }.distinct(), category) { category = it }
        vm.data.challenges.filter { category == "All" || it.category == category }.forEach { challenge -> Tile(Modifier.clickable { open("challenge/${challenge.id}") }) { Label(challenge.category); Heading(challenge.title, true); Body(challenge.body.first()); Body("${challenge.difficulty} · ${challenge.required} photos"); Label(if (vm.progress(challenge.id).optString("completed").isNotBlank()) "Completed" else "Explore challenge →") } }
    }
}

@Composable fun ChallengeDetail(vm: TravelViewModel, id: String, back: () -> Unit) {
    val challenge = vm.data.challenges.find { it.id == id }; val context = LocalContext.current
    if (challenge == null) { Page { Back(back); Empty("Challenge not found") }; return }
    val progress = vm.progress(id)
    val photos = progress.optJSONArray("photos")?.strings().orEmpty()
    val checks = progress.optJSONArray("checks")?.let { array -> (0 until array.length()).map { array.optInt(it) } }.orEmpty()
    val requirements = challenge.body.dropWhile { it != "REQUIREMENTS" }.drop(1)
    val completed = progress.optString("completed").isNotBlank()
    var pending by remember { mutableStateOf<File?>(null) }; var preview by remember { mutableStateOf<String?>(null) }; var confirm by remember { mutableStateOf(false) }; var error by remember { mutableStateOf<String?>(null) }
    fun add(uri: Uri) { try { val file = newPhoto(context); context.contentResolver.openInputStream(uri).use { input -> requireNotNull(input); file.outputStream().use { input.copyTo(it) } }; vm.patchProgress(id) { current -> current.put("photos", JSONArray(current.optJSONArray("photos")?.strings().orEmpty() + file.name)) } } catch (e: Exception) { error = e.message ?: "Could not add photo" } }
    val gallery = rememberLauncherForActivityResult(ActivityResultContracts.GetMultipleContents()) { uris -> uris.take((challenge.required - photos.size).coerceAtLeast(0)).forEach(::add) }
    val camera = rememberLauncherForActivityResult(ActivityResultContracts.TakePicture()) { success -> val file = pending; if (success && file != null) vm.patchProgress(id) { it.put("photos", JSONArray(photos + file.name)) } else file?.delete(); pending = null }
    Page { Back(back); Label(challenge.category); Heading(challenge.title); Body("${challenge.difficulty} · ${challenge.required} photos required"); if (completed) Label("Completed · ${progress.optString("completed")}")
        Body(challenge.body.first()); Tile { Heading("How to complete it", true); challenge.body.drop(2).takeWhile { it != "REQUIREMENTS" }.forEachIndexed { i, line -> Body("${i+1}. $line") }; Label("Requirements · tap to confirm"); requirements.forEachIndexed { i, line -> Row { Checkbox(i in checks, { checked -> vm.patchProgress(id) { it.put("checks", JSONArray(if (checked) checks + i else checks - i)) } }, enabled = !completed); Body(line) } } }
        Heading("Your photos · ${photos.size} / ${challenge.required}", true)
        photos.forEach { name -> Row { Photo(name, Modifier.size(120.dp).clickable { preview = name }); if (!completed) TextButton(onClick = { File(photoDir(context), name).delete(); vm.patchProgress(id) { it.put("photos", JSONArray(photos - name)) } }) { Text("Remove") } } }
        if (!completed && photos.size < challenge.required) { Action("Choose from photo library", { gallery.launch("image/*") }, true); Action("Take photo", { val file = newPhoto(context); pending = file; camera.launch(FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)) }, true) }
        if (!completed) { Action("Mark as completed", { vm.patchProgress(id) { it.put("completed", Instant.now().toString()) } }, enabled = photos.size >= challenge.required && checks.size == requirements.size); Body("Add ${challenge.required} photos and confirm each requirement to complete this challenge.") }
        else Action("Share challenge", { share(context, challenge.title, "I completed ${challenge.title} with ${photos.size} photos in Explore Spanish Wonders.") }, true)
        if (photos.isNotEmpty()) Action("Delete challenge progress", { confirm = true }, true)
    }
    if (preview != null) AlertDialog(onDismissRequest = { preview = null }, text = { Photo(preview!!, Modifier.fillMaxWidth().height(400.dp)) }, confirmButton = { TextButton(onClick = { preview = null }) { Text("Close") } })
    if (confirm) Confirm("Delete this challenge progress?", "This removes the saved photos from this device.", { confirm = false }) { photos.forEach { File(photoDir(context), it).delete() }; vm.deleteProgress(id); confirm = false; back() }
    if (error != null) AlertDialog(onDismissRequest = { error = null }, title = { Text("Unable to add photos") }, text = { Text(error.orEmpty()) }, confirmButton = { TextButton(onClick = { error = null }) { Text("OK") } })
}

@Composable fun GalleryScreen(vm: TravelViewModel, back: () -> Unit, open: (String) -> Unit) { val completed = vm.data.challenges.filter { vm.progress(it.id).optString("completed").isNotBlank() }; Page { Back(back); Heading("Completed challenges"); if (completed.isEmpty()) Empty("No completed challenges yet."); completed.forEach { challenge -> Tile(Modifier.clickable { open("challenge/${challenge.id}") }) { Heading(challenge.title, true); Body("${vm.progress(challenge.id).optJSONArray("photos")?.length() ?: 0} photos"); vm.progress(challenge.id).optJSONArray("photos")?.strings()?.firstOrNull()?.let { Photo(it, Modifier.fillMaxWidth().height(180.dp)) } } } } }
