package com.explorespanish.wonders

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

data class Place(val id: String, val title: String, val category: String, val location: String, val image: String, val body: List<String>, val latitude: Double, val longitude: Double)
data class Article(val id: String, val title: String, val category: String, val body: List<String>)
data class Challenge(val id: String, val title: String, val category: String, val difficulty: String, val required: Int, val body: List<String>)
data class Region(val id: String, val name: String, val zone: String, val image: String, val match: String, val tagline: String, val intro: String, val sections: List<Pair<String,String>>, val source: String)
data class QuizQuestion(val id: String, val regionId: String, val question: String, val options: List<String>, val correct: Int, val explanation: String)
data class Phrase(val id: String, val category: String, val spanish: String, val english: String, val note: String)

private fun JSONArray.objects() = (0 until length()).map { getJSONObject(it) }
private fun JSONObject.lines() = getJSONArray("body").strings()

class TravelData(private val context: Context) {
    private fun read(name: String) = JSONArray(context.assets.open("data/$name.json").bufferedReader().use { it.readText() })
    val places = read("places").objects().map { Place(it.getString("id"), it.getString("title"), it.getString("category"), it.getString("location"), it.getString("image"), it.lines(), it.getDouble("latitude"), it.getDouble("longitude")) }
    val articles = read("articles").objects().map { Article(it.getString("id"), it.getString("title"), it.getString("category"), it.lines()) }
    val challenges = read("challenges").objects().map { Challenge(it.getString("id"), it.getString("title"), it.getString("category"), it.getString("difficulty"), it.getString("photos_required").toInt(), it.lines()) }
    val regions = read("regions").objects().map { r -> Region(r.getString("id"), r.getString("name"), r.getString("zone"), r.getString("image"), r.getString("match"), r.getString("tagline"), r.getString("intro"), r.getJSONArray("sections").objects().map { it.getString("title") to it.getString("text") }, r.getString("source")) }
    val quiz = read("atlasQuiz").objects().map { QuizQuestion(it.getString("id"), it.getString("regionId"), it.getString("question"), it.getJSONArray("options").strings(), it.getInt("correct"), it.getString("explanation")) }
    val phrases = read("phrases").objects().map { Phrase(it.getString("id"), it.getString("category"), it.getString("spanish"), it.getString("english"), it.getString("note")) }
    fun image(context: Context, name: String): Int = context.resources.getIdentifier(name.replace('-', '_'), "drawable", context.packageName)
}
