package com.explorespanish.wonders

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.explorespanish.wonders.attribution.Jfr

val Cream = Color(0xFFFFF7E9)
val Navy = Color(0xFF102F53)
val Muted = Color(0xFF73869F)
val Coral = Color(0xFFFA453A)
val Teal = Color(0xFF269F92)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { MaterialTheme(colorScheme = lightColorScheme(primary = Navy, secondary = Teal, background = Cream, surface = Color.White)) { Jfr { NativeApp() } } }
    }
}

@Composable
fun NativeApp(vm: TravelViewModel = viewModel()) {
    val state by vm.state.collectAsState()
    val error by vm.error.collectAsState()
    val nav = rememberNavController()
    if (error != null) AlertDialog(onDismissRequest = vm::dismissError, title = { Text("Storage error") }, text = { Text(error.orEmpty()) }, confirmButton = { TextButton(onClick = vm::dismissError) { Text("OK") } })
    if (state == null) { Box(Modifier.fillMaxSize()) { CircularProgressIndicator() }; return }
    if (state?.optBoolean("onboarded") != true) { OnboardingScreen(vm); return }
    NavHost(navController = nav, startDestination = "main") {
        composable("main") { MainTabs(vm, onOpen = { nav.navigate(it) }) }
        composable("place/{id}", arguments = listOf(navArgument("id") { type = NavType.StringType })) { PlaceDetail(vm, it.arguments?.getString("id").orEmpty(), nav::popBackStack, nav::navigate) }
        composable("article/{id}") { ArticleDetail(vm, it.arguments?.getString("id").orEmpty(), nav::popBackStack) }
        composable("region/{id}") { RegionDetail(vm, it.arguments?.getString("id").orEmpty(), nav::popBackStack, nav::navigate) }
        composable("calculator/{kind}") { CalculatorScreen(vm, it.arguments?.getString("kind").orEmpty(), nav::popBackStack) }
        composable("challenge/{id}") { ChallengeDetail(vm, it.arguments?.getString("id").orEmpty(), nav::popBackStack) }
        composable("atlas") { AtlasScreen(vm, nav::popBackStack, nav::navigate) }
        composable("gallery") { GalleryScreen(vm, nav::popBackStack, nav::navigate) }
        composable("settings") { SettingsScreen(vm, nav::popBackStack) }
    }
}

fun share(context: android.content.Context, title: String, body: String) {
    context.startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).apply { type = "text/plain"; putExtra(Intent.EXTRA_SUBJECT, title); putExtra(Intent.EXTRA_TEXT, body) }, title))
}
fun openUrl(context: android.content.Context, url: String) { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url))) }
