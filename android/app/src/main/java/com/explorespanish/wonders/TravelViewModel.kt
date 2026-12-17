package com.explorespanish.wonders

import android.app.Application
import android.database.sqlite.SQLiteDatabase
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

private val Application.store by preferencesDataStore("travel")
private val stateKey = stringPreferencesKey("spanish-wonders-v1")

class TravelViewModel(private val app: Application) : AndroidViewModel(app) {
    val data = TravelData(app)
    private val stateFlow = MutableStateFlow<JSONObject?>(null)
    val state = stateFlow.asStateFlow()
    private val errorFlow = MutableStateFlow<String?>(null)
    val error = errorFlow.asStateFlow()

    init { viewModelScope.launch {
        try {
            val native = app.store.data.first()[stateKey]
            val legacy = if (native == null) readLegacy() else null
            val loaded = JSONObject(native ?: legacy ?: "{}")
            stateFlow.value = normalize(loaded)
            if (legacy != null) app.store.edit { it[stateKey] = stateFlow.value.toString() }
        } catch (e: Exception) { errorFlow.value = "Saved data could not be loaded: ${e.message}" }
    } }

    private fun readLegacy(): String? {
        val file = app.getDatabasePath("RKStorage")
        if (!file.exists()) return null
        SQLiteDatabase.openDatabase(file.path, null, SQLiteDatabase.OPEN_READONLY).use { db ->
            db.rawQuery("SELECT value FROM catalystLocalStorage WHERE key = ?", arrayOf("spanish-wonders-v1")).use { cursor ->
                return if (cursor.moveToFirst()) cursor.getString(0) else null
            }
        }
    }

    private fun normalize(raw: JSONObject): JSONObject {
        val value = JSONObject(raw.toString())
        if (!value.has("onboarded")) value.put("onboarded", false)
        if (value.optJSONArray("saved") == null) value.put("saved", JSONArray())
        if (value.optJSONObject("photos") == null) value.put("photos", JSONObject())
        if (value.optJSONObject("drafts") == null) value.put("drafts", JSONObject())
        val atlas = value.optJSONObject("atlas") ?: JSONObject()
        for (key in listOf("readRegions", "savedRegions", "savedPhrases")) if (atlas.optJSONArray(key) == null) atlas.put(key, JSONArray())
        if (atlas.optJSONObject("answers") == null) atlas.put("answers", JSONObject())
        value.put("atlas", atlas)
        return value
    }

    fun update(action: (JSONObject) -> Unit) {
        val current = stateFlow.value ?: return
        val next = JSONObject(current.toString())
        action(next)
        stateFlow.value = next
        viewModelScope.launch {
            try { app.store.edit { it[stateKey] = next.toString() } }
            catch (e: Exception) { errorFlow.value = "Could not save changes: ${e.message}" }
        }
    }
    fun dismissError() { errorFlow.value = null }
    fun setOnboarded(value: Boolean) = update { it.put("onboarded", value) }
    fun saved(id: String) = state.value?.optJSONArray("saved")?.contains(id) == true
    fun toggleSaved(id: String) = update { it.put("saved", (it.getJSONArray("saved").strings() as List<String>).toggle(id).toJson()) }
    fun atlasContains(key: String, id: String) = state.value?.optJSONObject("atlas")?.optJSONArray(key)?.contains(id) == true
    fun toggleAtlas(key: String, id: String) = update { root -> val atlas = root.getJSONObject("atlas"); atlas.put(key, atlas.getJSONArray(key).strings().toggle(id).toJson()) }
    fun answer(id: String) = state.value?.optJSONObject("atlas")?.getJSONObject("answers")?.optInt(id, -1) ?: -1
    fun setAnswer(id: String, selected: Int) = update { val answers = it.getJSONObject("atlas").getJSONObject("answers"); if (!answers.has(id)) answers.put(id, selected) }
    fun resetAnswers() = update { it.getJSONObject("atlas").put("answers", JSONObject()) }
    fun draft(kind: String) = state.value?.optJSONObject("drafts")?.optJSONObject(kind) ?: JSONObject()
    fun setDraft(kind: String, values: JSONObject) = update { it.getJSONObject("drafts").put(kind, values) }
    fun progress(id: String) = state.value?.optJSONObject("photos")?.optJSONObject(id) ?: JSONObject().put("photos", JSONArray()).put("checks", JSONArray())
    fun patchProgress(id: String, action: (JSONObject) -> Unit) = update { root ->
        val photos = root.getJSONObject("photos"); val current = JSONObject((photos.optJSONObject(id) ?: JSONObject().put("photos", JSONArray()).put("checks", JSONArray())).toString())
        action(current); photos.put(id, current)
    }
    fun deleteProgress(id: String) = update { it.getJSONObject("photos").remove(id) }
}

fun JSONArray.strings(): List<String> = (0 until length()).mapNotNull { optString(it).takeIf(String::isNotBlank) }
fun JSONArray.contains(value: String) = strings().contains(value)
fun List<String>.toggle(value: String) = if (contains(value)) filterNot { it == value } else this + value
fun List<String>.toJson() = JSONArray(this)
