extends Node3D
## Lightweight procedural FITHUB ARENA lobby. All geometry is generated at runtime.

const CAMERA_TARGET := Vector3(0.0, 1.45, 0.0)
const CAMERA_DISTANCE_DEFAULT := 5.35
const CAMERA_DISTANCE_MIN := 3.8
const CAMERA_DISTANCE_MAX := 14.5
const CAMERA_DRAG_SENSITIVITY := 0.008
const TOUCH_DRAG_SENSITIVITY := 0.006
const APPEARANCE_IDS := ["default", "neon_athlete", "arena_champion"]
const APPEARANCE_NAMES := ["DEFAULT", "NEON ATHLETE", "ARENA CHAMPION"]
const ATHLETE_SOURCE_HEIGHTS := [3.784, 1.769]
const ATHLETE_TARGET_HEIGHT := 2.26
const EVENT_CARDS := [
	{"eyebrow": "LIVE EVENT  /  02 DAYS LEFT", "title": "NEON ENDURANCE", "description": "Push your daily movement goal and help your squad light up the arena.", "reward": "+1,200 STEPS  ·  CYBER CORE", "progress": 0.53, "accent": Color("11c9f4")},
	{"eyebrow": "WEEKLY CHALLENGE  /  05 DAYS LEFT", "title": "AFTERBURN CIRCUIT", "description": "Keep your streak alive with three focused training sessions this week.", "reward": "7 DAY STREAK  ·  GOLD BADGE", "progress": 0.71, "accent": Color("ffba33")},
	{"eyebrow": "COMMUNITY EVENT  /  01 DAY LEFT", "title": "SQUAD STEP RACE", "description": "Every step moves your friends up the leaderboard. Your squad is in 4th place.", "reward": "SQUAD XP  ·  ARENA CREDIT", "progress": 0.38, "accent": Color("a879ff")}
]
const MISSION_GROUPS := {
	"DAILY": [
		{"title": "STEP RUNNER", "description": "Reach your movement goal today.", "detail": "4,200 / 8,000 STEPS", "reward": "+250 XP", "progress": 0.525, "accent": Color("11c9f4")},
		{"title": "WARM-UP PROTOCOL", "description": "Complete one focused training session.", "detail": "1 / 1 SESSION", "reward": "+150 XP", "progress": 1.0, "accent": Color("ffba33")},
		{"title": "STREAK IGNITION", "description": "Move for at least 20 minutes today.", "detail": "12 / 20 MINUTES", "reward": "+300 XP", "progress": 0.6, "accent": Color("a879ff")}
	],
	"WEEKLY": [
		{"title": "ARENA REGULAR", "description": "Show up for five training days this week.", "detail": "3 / 5 DAYS", "reward": "+900 XP", "progress": 0.6, "accent": Color("11c9f4")},
		{"title": "MILESTONE MAKER", "description": "Collect 40,000 steps across the week.", "detail": "26,400 / 40,000 STEPS", "reward": "+1,200 XP", "progress": 0.66, "accent": Color("ffba33")},
		{"title": "CONSISTENCY CORE", "description": "Complete three training sessions this week.", "detail": "2 / 3 SESSIONS", "reward": "+750 XP", "progress": 0.67, "accent": Color("a879ff")}
	]
}
const DAILY_BODY_SPLITS := [
	["LEGS", "CORE"], ["ARMS", "HANDS"], ["LEGS", "ARMS"], ["HANDS", "CORE"],
	["LEGS", "HANDS"], ["ARMS", "CORE"], ["LEGS", "CORE"]
]
const BODY_WORKOUTS := {
	"LEGS": {"icon": "◉", "subtitle": "LOWER BODY  /  STRENGTH", "moves": "SQUATS  ·  REVERSE LUNGES  ·  CALF RAISES", "target": "3 ROUNDS  ·  8 MIN"},
	"HANDS": {"icon": "✦", "subtitle": "HANDS & WRISTS  /  MOBILITY", "moves": "WRIST CIRCLES  ·  PALM PRESSES  ·  FINGER OPENS", "target": "3 ROUNDS  ·  6 MIN"},
	"ARMS": {"icon": "⬡", "subtitle": "ARMS & SHOULDERS  /  STRENGTH", "moves": "ARM CIRCLES  ·  WALL PUSH-UPS  ·  OVERHEAD REACH", "target": "3 ROUNDS  ·  8 MIN"},
	"CORE": {"icon": "✣", "subtitle": "CORE BODY  /  STABILITY", "moves": "STANDING KNEE DRIVES  ·  SIDE REACHES  ·  BRACE HOLDS", "target": "3 ROUNDS  ·  7 MIN"}
}
const INVENTORY_ITEMS := [
	{"id": "power_gloves", "name": "POWER GLOVES", "category": "EQUIPMENT", "rarity": "RARE", "icon": "◈", "description": "Reinforced training gloves tuned for high-intensity arena circuits.", "accent": Color("11c9f4")},
	{"id": "neon_shoes", "name": "NEON SHOES", "category": "EQUIPMENT", "rarity": "EPIC", "icon": "»", "description": "Lightweight runners with a bright energy-trail finish.", "accent": Color("b57cff")},
	{"id": "energy_band", "name": "ENERGY BAND", "category": "EQUIPMENT", "rarity": "COMMON", "icon": "◉", "description": "A simple wearable band used to track your training session.", "accent": Color("a9c2d2")},
	{"id": "protein_boost", "name": "PROTEIN BOOST", "category": "BOOSTS", "rarity": "RARE", "icon": "✚", "description": "A sample recovery boost item. It has no gameplay effect yet.", "accent": Color("11c9f4")},
	{"id": "recovery_drink", "name": "RECOVERY DRINK", "category": "BOOSTS", "rarity": "COMMON", "icon": "◒", "description": "A sample hydration item for the post-workout locker.", "accent": Color("a9c2d2")},
	{"id": "champion_wristband", "name": "CHAMPION WRISTBAND", "category": "EQUIPMENT", "rarity": "EPIC", "icon": "✦", "description": "A commemorative wristband earned in the arena showcase.", "accent": Color("ffba33")}
]
const SPIN_REWARDS := [
	{"id": "xp_100", "name": "100 XP", "type": "XP", "amount": 100, "weight": 30.0, "accent": Color("11c9f4")},
	{"id": "coins_50", "name": "50 COINS", "type": "COINS", "amount": 50, "weight": 25.0, "accent": Color("ffba33")},
	{"id": "energy_band", "name": "ENERGY BAND", "type": "ITEM", "amount": 1, "weight": 15.0, "accent": Color("a9c2d2")},
	{"id": "xp_150", "name": "150 XP", "type": "XP", "amount": 150, "weight": 15.0, "accent": Color("7ceaff")},
	{"id": "protein_boost", "name": "PROTEIN BOOST", "type": "ITEM", "amount": 1, "weight": 10.0, "accent": Color("a879ff")},
	{"id": "champion_wristband", "name": "CHAMPION WRISTBAND", "type": "ITEM", "amount": 1, "weight": 5.0, "accent": Color("ffcf58")}
]
const PASS_TIERS := [
	{"level": 1, "required_xp": 0, "reward": "50 COINS", "type": "COINS", "amount": 50, "id": "coins_50", "accent": Color("ffba33")},
	{"level": 2, "required_xp": 100, "reward": "ENERGY BAND", "type": "ITEM", "amount": 1, "id": "energy_band", "accent": Color("a9c2d2")},
	{"level": 3, "required_xp": 250, "reward": "100 COINS", "type": "COINS", "amount": 100, "id": "coins_100", "accent": Color("ffba33")},
	{"level": 4, "required_xp": 450, "reward": "PROTEIN BOOST", "type": "ITEM", "amount": 1, "id": "protein_boost", "accent": Color("a879ff")},
	{"level": 5, "required_xp": 700, "reward": "CHAMPION WRISTBAND", "type": "ITEM", "amount": 1, "id": "champion_wristband", "accent": Color("ffba33")}
]
const RANK_TIERS := [
	{"name": "ROOKIE", "required_xp": 0, "accent": Color("9bb2c3")},
	{"name": "BRONZE", "required_xp": 100, "accent": Color("d58d50")},
	{"name": "SILVER", "required_xp": 250, "accent": Color("c7e3f2")},
	{"name": "GOLD", "required_xp": 450, "accent": Color("ffcf58")},
	{"name": "CHAMPION", "required_xp": 700, "accent": Color("a879ff")}
]
const RANK_SAMPLE_PLAYERS := [
	{"name": "NOVA", "score": 860, "avatar": "NV"},
	{"name": "RUXS", "score": 640, "avatar": "RX"},
	{"name": "LIGHTROBOTY", "score": 420, "avatar": "LT"},
	{"name": "MIKEY", "score": 180, "avatar": "MK"}
]

class RewardWheel extends Control:
	var labels: Array[String] = ["1", "2", "3", "4", "5", "6"]
	var weights: Array[float] = [30.0, 25.0, 15.0, 15.0, 10.0, 5.0]
	var colors: Array[Color] = [Color("117fa2"), Color("9c6a13"), Color("536d7b"), Color("126b91"), Color("6840a0"), Color("b37a1a")]
	var _font: Font

	func _ready() -> void:
		_font = ThemeDB.fallback_font
		resized.connect(_update_pivot)
		_update_pivot()

	func _update_pivot() -> void:
		pivot_offset = size * 0.5

	func _draw() -> void:
		var center := size * 0.5
		var radius := minf(size.x, size.y) * 0.46
		var total_weight := 0.0
		for weight in weights:
			total_weight += weight
		var progress := 0.0
		for index in labels.size():
			var start_angle := -PI * 0.5 + TAU * progress
			var span := TAU * weights[index] / total_weight
			var points := PackedVector2Array([center])
			for step in range(13):
				var angle := start_angle + span * float(step) / 12.0
				points.append(center + Vector2(cos(angle), sin(angle)) * radius)
			draw_colored_polygon(points, colors[index])
			draw_line(center, center + Vector2(cos(start_angle), sin(start_angle)) * radius, Color("a8ebff"), 2.0, true)
			var middle := start_angle + span * 0.5
			var label_position := center + Vector2(cos(middle), sin(middle)) * radius * 0.67
			if _font != null:
				draw_string(_font, label_position + Vector2(-10.0, 4.0), labels[index], HORIZONTAL_ALIGNMENT_CENTER, 20.0, 12, Color("f4fbff"))
			progress += weights[index] / total_weight
		draw_arc(center, radius + 1.0, 0.0, TAU, 72, Color("65ddff"), 4.0, true)
		draw_circle(center, radius * 0.28, Color("06182b"))
		draw_arc(center, radius * 0.28, 0.0, TAU, 48, Color("ffca4a"), 3.0, true)
		if _font != null:
			draw_string(_font, center + Vector2(-18.0, 4.0), "SPIN", HORIZONTAL_ALIGNMENT_CENTER, 36.0, 11, Color("f7fdff"))


class WorkoutPoseGuide extends Control:
	var body_part := "LEGS"
	var _glow := Color("f14dff")

	func _draw() -> void:
		var unit := minf(size.x, size.y)
		var center_x := size.x * 0.5
		var head := Vector2(center_x, size.y * 0.17)
		var shoulder := Vector2(center_x, size.y * 0.32)
		var hip := Vector2(center_x, size.y * (0.56 if body_part == "LEGS" else 0.53))
		var left_hand := Vector2(size.x * 0.13, size.y * (0.37 if body_part != "CORE" else 0.22))
		var right_hand := Vector2(size.x * 0.87, size.y * (0.37 if body_part != "CORE" else 0.37))
		if body_part in ["ARMS", "HANDS"]:
			left_hand = Vector2(size.x * 0.34, size.y * 0.13)
			right_hand = Vector2(size.x * 0.66, size.y * 0.13)
		var left_elbow := (shoulder + left_hand) * 0.52
		var right_elbow := (shoulder + right_hand) * 0.52
		var left_knee := Vector2(size.x * (0.39 if body_part == "LEGS" else 0.44), size.y * (0.73 if body_part == "LEGS" else 0.76))
		var right_knee := Vector2(size.x * (0.61 if body_part == "LEGS" else 0.56), size.y * (0.73 if body_part == "LEGS" else 0.76))
		var left_ankle := Vector2(size.x * 0.32, size.y * 0.94)
		var right_ankle := Vector2(size.x * 0.68, size.y * 0.94)
		var segments: Array = [[shoulder, hip], [shoulder, left_elbow], [left_elbow, left_hand], [shoulder, right_elbow], [right_elbow, right_hand], [hip, left_knee], [left_knee, left_ankle], [hip, right_knee], [right_knee, right_ankle]]
		for segment in segments:
			draw_line(segment[0], segment[1], Color(_glow, 0.25), maxf(8.0, unit * 0.025), true)
			draw_line(segment[0], segment[1], _glow, maxf(2.0, unit * 0.008), true)
		for joint in [head, shoulder, hip, left_elbow, right_elbow, left_knee, right_knee, left_hand, right_hand, left_ankle, right_ankle]:
			draw_circle(joint, maxf(4.0, unit * 0.016), Color("ffffff"))
			draw_arc(joint, maxf(5.0, unit * 0.022), 0.0, TAU, 24, _glow, 2.0, true)

var _camera: Camera3D
var _platform: Node3D
var _orbit_rings: Array[Node3D] = []
var _camera_yaw := 0.0
var _camera_pitch := 0.28
var _camera_distance := CAMERA_DISTANCE_DEFAULT
var _dragging_mouse := false
var _dragging_touch := false
var _last_touch_position := Vector2.ZERO
var _pulse_light: OmniLight3D
var _platform_pulse_material: StandardMaterial3D
var _holo_scanners: Array[MeshInstance3D] = []
var _elapsed := 0.0
var _toast_label: Label
var _start_button: Button
var _athlete: Node3D
var _avatar_style := 0
var _selected_character_id := "remy"
var _showcase_original_style := 0
var _appearance_style := 0
var _appearance_by_style := [0, 0]
var _showcase_original_appearances := [0, 0]
var _showcase_overlay: Control
var _showcase_panel: Control
var _showcase_name: Label
var _showcase_role: Label
var _showcase_appearance_label: Label
var _showcase_preset_buttons: Array[Button] = []
var _camera_tween: Tween
var _male_choice: Button
var _female_choice: Button
var _showcase_male_choice: Button
var _showcase_female_choice: Button
var _active_top_tab: Button
var _events_overlay: Control
var _events_panel: Control
var _event_index := 0
var _event_title: Label
var _event_eyebrow: Label
var _event_description: Label
var _event_reward: Label
var _event_progress: ProgressBar
var _event_page: Label
var _event_banner: PanelContainer
var _track_event_button: Button
var _tracked_event_index := -1
var _event_progress_tween: Tween
var _overlay_tweens: Dictionary = {}
var _missions_overlay: Control
var _missions_panel: Control
var _missions_list: VBoxContainer
var _missions_daily_button: Button
var _missions_weekly_button: Button
var _missions_summary: Label
var _missions_footer: Label
var _missions_period := "DAILY"
var _mission_track_buttons: Array[Button] = []
var _mission_track_keys: Array[String] = []
var _tracked_missions: Dictionary = {}
var _daily_task_buttons: Array[Button] = []
var _today_body_parts: Array = []
var _active_body_task := "LEGS"
var _workout_overlay: Control
var _workout_panel: Control
var _workout_title: Label
var _workout_subtitle: Label
var _workout_status: Label
var _workout_camera_view: Control
var _workout_timer_label: Label
var _workout_score_label: Label
var _inventory_overlay: Control
var _inventory_panel: Control
var _inventory_grid: GridContainer
var _inventory_details_icon: Label
var _inventory_details_name: Label
var _inventory_details_category: Label
var _inventory_details_rarity: Label
var _inventory_details_description: Label
var _inventory_details_ownership: Label
var _inventory_equip_button: Button
var _inventory_summary: Label
var _inventory_motion_button: Button
var _inventory_filter_buttons: Array[Button] = []
var _inventory_filter := "ALL"
var _inventory_selected_id := "power_gloves"
var _equipped_inventory_items := {"neon_shoes": true}
var _motion_enabled := true
var _toast_tween: Tween
var _toast_generation := 0
var _button_tweens: Dictionary = {}
var _rng := RandomNumberGenerator.new()
var _spin_overlay: Control
var _spin_panel: Control
var _spin_wheel: RewardWheel
var _spin_button: Button
var _spin_close_button: Button
var _spin_count_label: Label
var _spin_balance_label: Label
var _spin_result_label: Label
var _spin_count := 3
var _spin_in_progress := false
var _session_xp := 0
var _session_coins := 0
var _inventory_reward_counts: Dictionary = {}
var _spin_tween: Tween
var _pass_overlay: Control
var _pass_panel: Control
var _pass_progress: ProgressBar
var _pass_progress_label: Label
var _pass_current_level_label: Label
var _pass_tier_grid: GridContainer
var _pass_detail_tier: Label
var _pass_free_reward: Label
var _pass_reward_status: Label
var _pass_claim_button: Button
var _pass_demo_xp_button: Button
var _rank_overlay: Control
var _rank_panel: Control
var _rank_tier_label: Label
var _rank_score_label: Label
var _rank_progress: ProgressBar
var _rank_progress_label: Label
var _rank_list: VBoxContainer
var _pass_note: Label
var _pass_tier_buttons: Array[Button] = []
var _pass_selected_tier := 0
var _pass_claimed: Dictionary = {}
var _pass_progress_tween: Tween

var _mat_floor: StandardMaterial3D
var _mat_structure: StandardMaterial3D
var _mat_metal: StandardMaterial3D
var _mat_cyan: StandardMaterial3D
var _mat_blue: StandardMaterial3D
var _mat_purple: StandardMaterial3D
var _mat_gold: StandardMaterial3D
var _mat_white: StandardMaterial3D
var _mat_suit: StandardMaterial3D
var _mat_skin: StandardMaterial3D
var _mat_shirt: StandardMaterial3D
var _mat_pants: StandardMaterial3D
var _mat_shoes: StandardMaterial3D
var _mat_trim: StandardMaterial3D


func _ready() -> void:
	_rng.randomize()
	_load_selected_character()
	_create_materials()
	_create_world()
	_create_lighting()
	_create_arena()
	_create_background()
	_create_player()
	_create_camera()
	_create_hud()
	_update_camera()


func _process(delta: float) -> void:
	_elapsed += delta
	if is_instance_valid(_platform):
		_platform.rotate_y(delta * 0.16)
	if is_instance_valid(_athlete):
		_athlete.position.y = 0.6 + sin(_elapsed * 2.0) * 0.018
		_athlete.rotation.y = sin(_elapsed * 0.55) * 0.025
	if _camera_tween != null and _camera_tween.is_running():
		_update_camera()
	for index in _orbit_rings.size():
		_orbit_rings[index].rotate_y(delta * (0.24 if index == 0 else -0.18))
	if is_instance_valid(_pulse_light):
		_pulse_light.light_energy = 0.9 + sin(_elapsed * 1.7) * 0.12
	if is_instance_valid(_platform_pulse_material):
		_platform_pulse_material.emission_energy_multiplier = 1.15 + sin(_elapsed * 2.1) * 0.2
	if is_instance_valid(_start_button) and _motion_enabled:
		var cta_scale := 1.0 + sin(_elapsed * 2.5) * 0.012
		_start_button.pivot_offset = _start_button.size * 0.5
		_start_button.scale = Vector2(cta_scale, cta_scale)
	for index in _holo_scanners.size():
		var scan_offset := fposmod(_elapsed * 0.55 + float(index) * 0.7, 1.0) * 2.0
		_holo_scanners[index].position.y = 1.4 + scan_offset


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo:
		if event.keycode == KEY_ESCAPE and is_instance_valid(_workout_overlay) and _workout_overlay.visible:
			_close_workout_session()
		elif event.keycode == KEY_ESCAPE and is_instance_valid(_events_overlay) and _events_overlay.visible:
			_close_events_panel()
		elif event.keycode == KEY_ESCAPE and is_instance_valid(_inventory_overlay) and _inventory_overlay.visible:
			_close_inventory_panel()
		elif event.keycode == KEY_ESCAPE and is_instance_valid(_spin_overlay) and _spin_overlay.visible:
			_close_spin_panel()
		elif event.keycode == KEY_ESCAPE and is_instance_valid(_pass_overlay) and _pass_overlay.visible:
			_close_pass_panel()
		elif event.keycode == KEY_ESCAPE and is_instance_valid(_rank_overlay) and _rank_overlay.visible:
			_close_rank_panel()
		elif event.keycode == KEY_ESCAPE and is_instance_valid(_missions_overlay) and _missions_overlay.visible:
			_close_missions_panel()
		elif event.keycode == KEY_ESCAPE and is_instance_valid(_showcase_overlay) and _showcase_overlay.visible:
			_close_character_showcase(false)
		elif event.keycode == KEY_R:
			_reset_camera()
		elif event.keycode == KEY_EQUAL or event.keycode == KEY_KP_ADD:
			_zoom_by(-1.0)
		elif event.keycode == KEY_MINUS or event.keycode == KEY_KP_SUBTRACT:
			_zoom_by(1.0)
	elif event is InputEventMouseButton:
		if event.button_index == MOUSE_BUTTON_LEFT:
			_dragging_mouse = event.pressed
		elif event.pressed and event.button_index == MOUSE_BUTTON_WHEEL_UP:
			_zoom_by(-1.0)
		elif event.pressed and event.button_index == MOUSE_BUTTON_WHEEL_DOWN:
			_zoom_by(1.0)
	elif event is InputEventMouseMotion and _dragging_mouse:
		_camera_yaw -= event.relative.x * CAMERA_DRAG_SENSITIVITY
		_camera_pitch = clampf(_camera_pitch + event.relative.y * CAMERA_DRAG_SENSITIVITY, -0.08, 0.72)
		_update_camera()
	elif event is InputEventScreenTouch:
		_dragging_touch = event.pressed
		_last_touch_position = event.position
	elif event is InputEventScreenDrag and _dragging_touch:
		var drag_delta: Vector2 = event.position - _last_touch_position
		_last_touch_position = event.position
		_camera_yaw -= drag_delta.x * TOUCH_DRAG_SENSITIVITY
		_camera_pitch = clampf(_camera_pitch + drag_delta.y * TOUCH_DRAG_SENSITIVITY, -0.08, 0.72)
		_update_camera()


func _create_materials() -> void:
	_mat_floor = _material(Color("07111f"), 0.5, 0.42)
	_mat_structure = _material(Color("101d30"), 0.72, 0.34)
	_mat_metal = _material(Color("26364a"), 0.82, 0.24)
	_mat_cyan = _material(Color("11c9f4"), 0.25, 0.24, Color("12bfff"), 1.7, true)
	_mat_blue = _material(Color("2563eb"), 0.2, 0.3, Color("1467ff"), 1.25, true)
	_mat_purple = _material(Color("8b5cf6"), 0.22, 0.32, Color("8b5cf6"), 0.95, true)
	_platform_pulse_material = _mat_cyan.duplicate() as StandardMaterial3D
	_mat_gold = _material(Color("ffba33"), 0.15, 0.3, Color("ff9e16"), 1.35, true)
	_mat_white = _material(Color("d8f5ff"), 0.1, 0.36, Color("b7edff"), 0.35)
	_mat_suit = _material(Color("d89b56"), 0.35, 0.42)
	_mat_skin = _material(Color("b97850"), 0.04, 0.72)
	_mat_shirt = _material(Color("127ea8"), 0.08, 0.52)
	_mat_pants = _material(Color("14243a"), 0.12, 0.62)
	_mat_shoes = _material(Color("111b29"), 0.18, 0.48)
	_mat_trim = _material(Color("ffbf3c"), 0.18, 0.35, Color("ffab28"), 0.55, true)


func _material(
	color: Color,
	metallic: float,
	roughness: float,
	emission: Color = Color.BLACK,
	emission_strength: float = 0.0,
	unshaded: bool = false
) -> StandardMaterial3D:
	var result := StandardMaterial3D.new()
	result.albedo_color = color
	result.metallic = metallic
	result.roughness = roughness
	if emission_strength > 0.0:
		result.emission_enabled = true
		result.emission = emission
		result.emission_energy_multiplier = emission_strength
	if unshaded:
		result.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	return result


func _create_world() -> void:
	var environment := Environment.new()
	environment.background_mode = Environment.BG_COLOR
	environment.background_color = Color("030916")
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	environment.ambient_light_color = Color("6a91b8")
	environment.ambient_light_energy = 0.68
	var world := WorldEnvironment.new()
	world.environment = environment
	add_child(world)


func _create_lighting() -> void:
	var key_light := DirectionalLight3D.new()
	key_light.rotation_degrees = Vector3(-48.0, -28.0, 0.0)
	key_light.light_color = Color("b8e7ff")
	key_light.light_energy = 1.22
	key_light.shadow_enabled = false
	add_child(key_light)

	_add_omni_light(Vector3(0.0, 3.8, -4.2), Color("2772ff"), 1.2, 13.0)
	_pulse_light = _add_omni_light(Vector3(0.0, 2.4, 0.0), Color("18c9ff"), 0.9, 7.0)


func _add_omni_light(position: Vector3, tint: Color, energy: float, range: float) -> OmniLight3D:
	var light := OmniLight3D.new()
	light.position = position
	light.light_color = tint
	light.light_energy = energy
	light.omni_range = range
	light.shadow_enabled = false
	add_child(light)
	return light


func _create_arena() -> void:
	var floor_mesh := PlaneMesh.new()
	floor_mesh.size = Vector2(44.0, 44.0)
	_add_mesh(self, floor_mesh, _mat_floor, Vector3(0.0, -0.18, 0.0))

	var arena_disc := _add_cylinder(self, 12.4, 0.22, _mat_structure, Vector3(0.0, -0.08, 0.0), 64)
	arena_disc.name = "ArenaFloor"
	_add_torus(self, 12.0, 0.055, _mat_blue, Vector3(0.0, 0.045, 0.0))
	_add_torus(self, 8.8, 0.035, _mat_cyan, Vector3(0.0, 0.05, 0.0))

	# Low-cost floor lanes visually pull attention toward the character.
	for side in [-1.0, 1.0]:
		_add_box(self, Vector3(0.08, 0.025, 13.0), _mat_cyan, Vector3(side * 5.9, -0.02, -2.0))
		_add_box(self, Vector3(0.05, 0.02, 7.0), _mat_gold, Vector3(side * 8.1, -0.01, -1.0))

	_platform = Node3D.new()
	_platform.name = "RotatingTrainingPlatform"
	_platform.position.y = 0.08
	add_child(_platform)
	_add_cylinder(_platform, 2.55, 0.45, _mat_metal, Vector3(0.0, 0.25, 0.0), 48)
	_add_cylinder(_platform, 2.38, 0.1, _mat_structure, Vector3(0.0, 0.51, 0.0), 48)
	_add_cylinder(_platform, 2.22, 0.12, _mat_structure, Vector3(0.0, 0.54, 0.0), 48)
	_add_torus(_platform, 2.48, 0.075, _mat_gold, Vector3(0.0, 0.5, 0.0))
	_add_torus(_platform, 2.18, 0.05, _mat_cyan, Vector3(0.0, 0.62, 0.0))
	_add_torus(_platform, 1.78, 0.035, _mat_purple, Vector3(0.0, 0.62, 0.0))
	var animated_ring := _add_torus(_platform, 1.56, 0.028, _platform_pulse_material, Vector3(0.0, 0.615, 0.0))
	_orbit_rings.append(animated_ring)
	var outer_ring := _add_torus(_platform, 1.92, 0.022, _mat_cyan, Vector3(0.0, 0.615, 0.0))
	_orbit_rings.append(outer_ring)
	for index in 12:
		var angle := TAU * float(index) / 12.0
		var marker := _add_box(
			_platform,
			Vector3(0.17, 0.035, 0.08),
			_mat_gold if index % 3 == 0 else _mat_cyan,
			Vector3(cos(angle) * 2.03, 0.62, sin(angle) * 2.03)
		)
		marker.rotation.y = -angle

	# Tall portal gives the simple arena a clear silhouette without heavy geometry.
	var portal := _add_torus(self, 3.2, 0.075, _mat_blue, Vector3(0.0, 3.55, -5.25))
	portal.rotation.x = PI * 0.5
	var inner_portal := _add_torus(self, 2.94, 0.035, _mat_cyan, Vector3(0.0, 3.55, -5.2))
	inner_portal.rotation.x = PI * 0.5
	for side in [-1.0, 1.0]:
		_add_box(self, Vector3(0.14, 4.8, 0.22), _mat_gold, Vector3(side * 3.18, 2.25, -5.2))

	_create_gym_equipment()


func _create_gym_equipment() -> void:
	# Compact modular stations frame the platform without crowding the character.
	for side in [-1.0, 1.0]:
		_create_treadmill(Vector3(side * 5.55, 0.0, 0.8), side)
		_create_squat_rack(Vector3(side * 4.55, 0.0, -4.2), side)
		_create_weight_bench(Vector3(side * 7.6, 0.0, 1.6), side)
		_create_dumbbell_stand(Vector3(side * 7.1, 0.0, -1.7), side)
		_create_hologram_panel(side)

	# A low-poly overhead ring gives the room a ceiling and a stronger silhouette.
	_add_torus(self, 6.2, 0.075, _mat_blue, Vector3(0.0, 5.25, -4.9))
	_add_torus(self, 5.8, 0.035, _mat_cyan, Vector3(0.0, 5.23, -4.9))
	for side in [-1.0, 1.0]:
		var beam := _add_box(self, Vector3(0.12, 5.0, 0.16), _mat_metal, Vector3(side * 5.9, 2.55, -4.9))
		beam.rotation.z = side * -0.035
		_add_box(self, Vector3(0.055, 4.6, 0.04), _mat_cyan, Vector3(side * 5.78, 2.55, -4.8))


func _create_hologram_panel(side: float) -> void:
	var center_x := side * 7.35
	var center_y := 2.45
	var center_z := -2.65
	_add_box(self, Vector3(2.45, 2.85, 0.11), _mat_structure, Vector3(center_x, center_y, center_z - 0.06))
	for edge_x in [-1.2, 1.2]:
		_add_box(self, Vector3(0.055, 2.9, 0.045), _mat_cyan, Vector3(center_x + edge_x, center_y, center_z + 0.03))
	for edge_y in [-1.4, 1.4]:
		_add_box(self, Vector3(2.45, 0.055, 0.045), _mat_blue, Vector3(center_x, center_y + edge_y, center_z + 0.03))
	for scanline in 3:
		_add_box(self, Vector3(2.12, 0.018, 0.035), _mat_blue, Vector3(center_x, center_y - 0.88 + float(scanline) * 0.26, center_z + 0.045))
	var scanner := _add_box(self, Vector3(2.08, 0.035, 0.045), _mat_cyan, Vector3(center_x, 1.4, center_z + 0.065))
	_holo_scanners.append(scanner)
	var panel_title := Label3D.new()
	panel_title.text = "PLAYER // LV.25" if side < 0.0 else "DAILY ARENA // 01"
	panel_title.position = Vector3(center_x, center_y + 1.12, center_z + 0.1)
	panel_title.pixel_size = 0.0035
	panel_title.font_size = 22
	panel_title.outline_size = 3
	panel_title.modulate = Color("e4fbff")
	panel_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	add_child(panel_title)
	var panel_footer := Label3D.new()
	panel_footer.text = "4,200 / 8,000 STEPS" if side < 0.0 else "STREAK 07 // +1K"
	panel_footer.position = Vector3(center_x, center_y - 1.16, center_z + 0.1)
	panel_footer.pixel_size = 0.0035
	panel_footer.font_size = 20
	panel_footer.outline_size = 3
	panel_footer.modulate = Color("79e8ff")
	panel_footer.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	add_child(panel_footer)

	# A stylized running silhouette adds motion language to both side displays.
	_add_sphere(self, 0.13, _mat_white, Vector3(center_x, center_y + 0.87, center_z + 0.12))
	_add_hologram_segment(center_x, center_y, center_z + 0.12, Vector2(0.0, 0.7), Vector2(-0.06, 0.05), 0.055)
	_add_hologram_segment(center_x, center_y, center_z + 0.13, Vector2(-0.04, 0.48), Vector2(-0.46, 0.25), 0.045)
	_add_hologram_segment(center_x, center_y, center_z + 0.13, Vector2(-0.46, 0.25), Vector2(-0.55, 0.04), 0.04)
	_add_hologram_segment(center_x, center_y, center_z + 0.13, Vector2(0.0, 0.42), Vector2(0.38, 0.58), 0.045)
	_add_hologram_segment(center_x, center_y, center_z + 0.13, Vector2(0.38, 0.58), Vector2(0.5, 0.75), 0.04)
	_add_hologram_segment(center_x, center_y, center_z + 0.14, Vector2(-0.06, 0.05), Vector2(-0.38, -0.34), 0.06)
	_add_hologram_segment(center_x, center_y, center_z + 0.14, Vector2(-0.38, -0.34), Vector2(-0.72, -0.18), 0.05)
	_add_hologram_segment(center_x, center_y, center_z + 0.14, Vector2(-0.06, 0.05), Vector2(0.36, -0.2), 0.06)
	_add_hologram_segment(center_x, center_y, center_z + 0.14, Vector2(0.36, -0.2), Vector2(0.62, -0.56), 0.05)
	_add_hologram_segment(center_x, center_y, center_z + 0.14, Vector2(0.62, -0.56), Vector2(0.82, -0.58), 0.04)


func _add_hologram_segment(center_x: float, center_y: float, z: float, start: Vector2, finish: Vector2, thickness: float) -> void:
	var direction := finish - start
	var midpoint := (start + finish) * 0.5
	var segment := _add_box(
		self,
		Vector3(thickness, direction.length(), 0.035),
		_mat_cyan,
		Vector3(center_x + midpoint.x, center_y + midpoint.y, z)
	)
	segment.rotation.z = atan2(-direction.x, direction.y)


func _create_treadmill(origin: Vector3, side: float) -> void:
	_add_box(self, Vector3(1.48, 0.16, 2.18), _mat_metal, origin + Vector3(0.0, 0.28, 0.0))
	_add_box(self, Vector3(1.18, 0.035, 1.72), _mat_floor, origin + Vector3(0.0, 0.38, 0.08))
	_add_box(self, Vector3(1.52, 0.075, 0.12), _mat_cyan, origin + Vector3(0.0, 0.39, 0.92))
	for rail_side in [-1.0, 1.0]:
		_add_box(self, Vector3(0.09, 0.68, 0.1), _mat_metal, origin + Vector3(rail_side * 0.59, 0.68, 0.78))
		var grip := _add_box(self, Vector3(0.1, 0.08, 0.75), _mat_gold, origin + Vector3(rail_side * 0.59, 1.02, 0.44))
		grip.rotation.x = -0.18
	var console := _add_box(self, Vector3(0.72, 0.42, 0.12), _mat_structure, origin + Vector3(0.0, 1.12, 0.82))
	console.rotation.x = -0.1
	_add_box(self, Vector3(0.48, 0.19, 0.035), _mat_blue, origin + Vector3(0.0, 1.13, 0.745))
	_add_box(self, Vector3(0.08, 0.045, 0.04), _mat_trim, origin + Vector3(side * 0.2, 0.98, 0.7))


func _create_squat_rack(origin: Vector3, side: float) -> void:
	for rack_side in [-1.0, 1.0]:
		_add_box(self, Vector3(0.12, 2.35, 0.14), _mat_metal, origin + Vector3(rack_side * 0.78, 1.18, 0.0))
		_add_box(self, Vector3(0.16, 0.13, 0.2), _mat_gold, origin + Vector3(rack_side * 0.78, 1.52, 0.0))
	var top_bar := _add_box(self, Vector3(1.75, 0.12, 0.12), _mat_cyan, origin + Vector3(0.0, 2.28, 0.0))
	top_bar.name = "PullUpBar"
	var barbell := _add_box(self, Vector3(2.2, 0.08, 0.08), _mat_white, origin + Vector3(0.0, 1.63, 0.1))
	barbell.name = "Barbell"
	for rack_side in [-1.0, 1.0]:
		for plate_index in 2:
			var plate := _add_cylinder(
				self, 0.27 - float(plate_index) * 0.04, 0.09, _mat_blue if plate_index == 0 else _mat_gold,
				origin + Vector3(rack_side * (0.96 + float(plate_index) * 0.12), 1.63, 0.1), 20
			)
			plate.rotation.z = PI * 0.5


func _create_weight_bench(origin: Vector3, side: float) -> void:
	_add_box(self, Vector3(1.12, 0.16, 2.0), _mat_structure, origin + Vector3(0.0, 0.65, 0.0))
	_add_box(self, Vector3(1.02, 0.11, 1.88), _mat_blue, origin + Vector3(0.0, 0.78, 0.0))
	for foot_side in [-1.0, 1.0]:
		_add_box(self, Vector3(0.12, 0.62, 0.14), _mat_metal, origin + Vector3(foot_side * 0.36, 0.32, -0.48))
		_add_box(self, Vector3(0.12, 0.42, 0.14), _mat_metal, origin + Vector3(foot_side * 0.36, 0.22, 0.58))
	_add_box(self, Vector3(1.55, 0.055, 0.055), _mat_white, origin + Vector3(0.0, 1.38, -0.6))
	for end_side in [-1.0, 1.0]:
		var end_weight := _add_cylinder(self, 0.24, 0.13, _mat_gold if side < 0.0 else _mat_cyan, origin + Vector3(end_side * 0.64, 1.38, -0.6), 20)
		end_weight.rotation.z = PI * 0.5


func _create_dumbbell_stand(origin: Vector3, side: float) -> void:
	_add_box(self, Vector3(1.52, 0.12, 0.44), _mat_metal, origin + Vector3(0.0, 0.72, 0.0))
	_add_box(self, Vector3(1.38, 0.07, 0.32), _mat_blue, origin + Vector3(0.0, 0.81, 0.0))
	for stand_side in [-1.0, 1.0]:
		_add_box(self, Vector3(0.1, 0.7, 0.12), _mat_structure, origin + Vector3(stand_side * 0.58, 0.36, 0.0))
	for index in 4:
		var x := (float(index) - 1.5) * 0.31
		var weight_material: Material = _mat_gold if (index + int(abs(side))) % 2 == 0 else _mat_cyan
		_add_cylinder(self, 0.13, 0.09, weight_material, origin + Vector3(x - 0.09, 0.96, 0.0), 16)
		_add_cylinder(self, 0.13, 0.09, weight_material, origin + Vector3(x + 0.09, 0.96, 0.0), 16)
		_add_cylinder(self, 0.04, 0.42, _mat_white, origin + Vector3(x, 0.96, 0.0), 12)


func _create_background() -> void:
	# A restrained skyline: a few low-poly towers with emissive bands.
	var towers := [
		Vector3(-8.2, 3.2, -7.0), Vector3(-6.2, 2.5, -9.1),
		Vector3(-4.6, 1.8, -8.2), Vector3(4.8, 2.2, -8.8),
		Vector3(6.6, 3.4, -9.4), Vector3(8.5, 2.8, -6.8)
	]
	for index in towers.size():
		var tower_position: Vector3 = towers[index]
		var height := tower_position.y * 2.0
		var width := 1.25 if index % 2 == 0 else 0.92
		_add_box(
			self,
			Vector3(width, height, 0.85),
			_mat_structure,
			Vector3(tower_position.x, height * 0.5 - 0.1, tower_position.z)
		)
		_add_box(
			self,
			Vector3(width + 0.12, 0.09, 0.94),
			_mat_blue if index % 2 == 0 else _mat_cyan,
			Vector3(tower_position.x, height * 0.32, tower_position.z)
		)
		_add_box(
			self,
			Vector3(width + 0.12, 0.045, 0.94),
			_mat_gold,
			Vector3(tower_position.x, height * 0.72, tower_position.z)
		)
		_add_box(
			self,
			Vector3(0.055, height * 0.48, 0.06),
			_mat_cyan,
			Vector3(tower_position.x - width * 0.29, height * 0.48, tower_position.z + 0.46)
		)

	# Foreground plinths frame the lobby but leave the orbit camera unobstructed.
	for side in [-1.0, 1.0]:
		_add_box(self, Vector3(0.32, 3.0, 0.34), _mat_metal, Vector3(side * 10.4, 1.35, -1.8))
		_add_box(self, Vector3(0.09, 2.5, 0.4), _mat_gold, Vector3(side * 10.4, 1.4, -1.6))
		_add_box(self, Vector3(2.2, 0.32, 1.5), _mat_structure, Vector3(side * 9.4, 0.16, 2.8))
		_add_box(self, Vector3(1.8, 0.055, 1.54), _mat_cyan, Vector3(side * 9.4, 0.34, 2.8))


func _create_player() -> void:
	_athlete = Node3D.new()
	_athlete.name = "Athlete"
	_athlete.position.y = 0.6
	add_child(_athlete)
	_load_athlete_variant()


func _load_athlete_variant() -> void:
	for child in _athlete.get_children():
		_athlete.remove_child(child)
		child.queue_free()
	var asset_path := "res://assets/characters/mixamo/athlete_female.glb" if _avatar_style == 1 else "res://assets/characters/mixamo/athlete_male.glb"
	if ResourceLoader.exists(asset_path):
		var athlete_scene := load(asset_path) as PackedScene
		if athlete_scene != null:
			var imported_athlete := athlete_scene.instantiate()
			imported_athlete.name = "MixamoAthlete"
			# Normalize both source meshes to the same measured 2.26-unit lobby height.
			var model_scale: float = ATHLETE_TARGET_HEIGHT / float(ATHLETE_SOURCE_HEIGHTS[_avatar_style])
			imported_athlete.scale = Vector3.ONE * model_scale * 0.92
			_athlete.add_child(imported_athlete)
			_apply_appearance(imported_athlete, _appearance_style)
			var pop := create_tween()
			pop.tween_property(imported_athlete, "scale", Vector3.ONE * model_scale, 0.22).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
			_play_idle_animation(imported_athlete)
			return
	_build_procedural_athlete(_avatar_style == 1)


func _play_idle_animation(character: Node) -> void:
	var animation_player := character.find_child("AnimationPlayer", true, false) as AnimationPlayer
	if animation_player == null:
		return
	var first_animation := ""
	var longest_animation := ""
	var longest_duration := -1.0
	for animation_name in animation_player.get_animation_list():
		if first_animation.is_empty():
			first_animation = animation_name
		var lower_name := animation_name.to_lower()
		if lower_name.contains("idle") or lower_name.contains("breath") or lower_name.contains("stand"):
			var idle_clip := animation_player.get_animation(animation_name)
			if idle_clip != null:
				idle_clip.loop_mode = Animation.LOOP_LINEAR
			animation_player.play(animation_name)
			return
		var clip := animation_player.get_animation(animation_name)
		if clip != null and clip.length > longest_duration:
			longest_duration = clip.length
			longest_animation = animation_name
	if not longest_animation.is_empty():
		var selected_clip := animation_player.get_animation(longest_animation)
		if selected_clip != null:
			selected_clip.loop_mode = Animation.LOOP_LINEAR
		animation_player.play(longest_animation)
	elif not first_animation.is_empty():
		animation_player.play(first_animation)


func _build_procedural_athlete(female_style: bool) -> void:
	var body := Node3D.new()
	body.name = "ProceduralAthlete"
	_athlete.add_child(body)
	var shirt_mat: Material = _mat_shirt if not female_style else _mat_blue
	var trim_mat: Material = _mat_trim if not female_style else _mat_cyan
	var torso_width := 0.72 if not female_style else 0.62
	_add_capsule(body, 0.31 if female_style else 0.35, 0.88, shirt_mat, Vector3(0.0, 1.78, 0.0))
	_add_sphere(body, 0.31 if female_style else 0.36, shirt_mat, Vector3(0.0, 2.18, 0.0))
	_add_capsule(body, 0.24, 0.32, _mat_pants, Vector3(0.0, 1.17, 0.0))
	_add_cylinder(body, 0.105, 0.18, _mat_skin, Vector3(0.0, 2.38, 0.0), 12)
	_add_sphere(body, 0.235, _mat_skin, Vector3(0.0, 2.66, 0.0))
	_add_sphere(body, 0.24, _mat_pants if female_style else _mat_structure, Vector3(0.0, 2.79, -0.035))
	_add_box(body, Vector3(0.17, 0.035, 0.025), trim_mat, Vector3(0.0, 2.69, 0.22))
	_add_sphere(body, 0.045, _mat_skin, Vector3(0.0, 2.61, 0.23))
	_add_box(body, Vector3(torso_width, 0.1, 0.05), trim_mat, Vector3(0.0, 1.43, 0.3))
	_add_box(body, Vector3(0.09, 0.36, 0.055), _mat_cyan, Vector3(0.0, 1.88, 0.34))
	_add_box(body, Vector3(0.12, 0.12, 0.08), _mat_gold, Vector3(0.0, 1.38, 0.33))
	for side in [-1.0, 1.0]:
		_add_sphere(body, 0.18 if not female_style else 0.15, shirt_mat, Vector3(side * torso_width * 0.48, 2.13, 0.0))
		var upper_arm := _add_capsule(body, 0.125, 0.55, shirt_mat, Vector3(side * 0.48, 1.87, 0.0))
		upper_arm.rotation.z = side * -0.14
		_add_sphere(body, 0.115, _mat_skin, Vector3(side * 0.55, 1.56, 0.015))
		var forearm := _add_capsule(body, 0.095, 0.48, _mat_skin, Vector3(side * 0.57, 1.31, 0.015))
		forearm.rotation.z = side * -0.035
		_add_sphere(body, 0.105, _mat_skin, Vector3(side * 0.58, 1.07, 0.04))
		var thigh := _add_capsule(body, 0.16 if not female_style else 0.145, 0.61, _mat_pants, Vector3(side * 0.16, 0.85, 0.0))
		thigh.rotation.z = side * -0.025
		_add_sphere(body, 0.12, _mat_shoes, Vector3(side * 0.16, 0.48, 0.0))
		var calf := _add_capsule(body, 0.115, 0.55, _mat_pants, Vector3(side * 0.16, 0.27, 0.0))
		calf.rotation.z = side * 0.025
		_add_box(body, Vector3(0.31, 0.16, 0.48), _mat_shoes, Vector3(side * 0.16, 0.04, 0.13))
		_add_box(body, Vector3(0.28, 0.035, 0.42), trim_mat, Vector3(side * 0.16, -0.045, 0.14))
	if female_style:
		_add_sphere(body, 0.12, _mat_skin, Vector3(0.0, 2.42, -0.25))
	else:
		_add_box(body, Vector3(0.3, 0.07, 0.26), _mat_pants, Vector3(0.0, 1.33, 0.0))


func _select_athlete(style_index: int) -> void:
	_preview_athlete(style_index)
	_save_selected_character()
	_show_toast("%s athlete selected" % ("Female" if _avatar_style == 1 else "Male"))


func _preview_athlete(style_index: int) -> void:
	_avatar_style = clampi(style_index, 0, 1)
	_appearance_style = _appearance_by_style[_avatar_style]
	_set_button_highlight(_male_choice, _avatar_style == 0)
	_set_button_highlight(_female_choice, _avatar_style == 1)
	_set_button_highlight(_showcase_male_choice, _avatar_style == 0)
	_set_button_highlight(_showcase_female_choice, _avatar_style == 1)
	_load_athlete_variant()
	_update_showcase_labels()
	_update_appearance_controls()


func _set_appearance(appearance_index: int) -> void:
	_appearance_style = clampi(appearance_index, 0, APPEARANCE_IDS.size() - 1)
	_appearance_by_style[_avatar_style] = _appearance_style
	if is_instance_valid(_athlete):
		for child in _athlete.get_children():
			if child is Node3D and child.name == "MixamoAthlete":
				_apply_appearance(child, _appearance_style)
	_update_appearance_controls()


func _apply_appearance(character: Node, appearance_index: int) -> void:
	var tint := Color("72eaff") if appearance_index == 1 else Color("c19aff")
	var accent := Color("10dfff") if appearance_index == 1 else Color("ae62ff")
	var meshes: Array[Node] = [character]
	while not meshes.is_empty():
		var current: Node = meshes.pop_back()
		if current is MeshInstance3D and current.mesh != null:
			var mesh_instance := current as MeshInstance3D
			# Always start from the imported GLB materials so switching presets or
			# returning to Default never stacks tints or leaves stale overrides.
			for surface_index in range(mesh_instance.mesh.get_surface_count()):
				mesh_instance.set_surface_override_material(surface_index, null)
			if appearance_index == 0:
				for child in current.get_children():
					meshes.append(child)
				continue
			for surface_index in range(mesh_instance.mesh.get_surface_count()):
				var source_material := mesh_instance.mesh.surface_get_material(surface_index)
				if source_material == null:
					continue
				var surface_name := source_material.resource_name.to_lower()
				var mesh_name := mesh_instance.name.to_lower()
				var is_female_body := _avatar_style == 1 and surface_name.contains("ch02_body")
				var is_male_outfit := _avatar_style == 0 and (mesh_name in ["tops", "bottoms", "shoes"])
				if not is_female_body and not is_male_outfit:
					continue
				var customized := source_material.duplicate() as StandardMaterial3D
				if customized == null:
					continue
				customized.resource_local_to_scene = true
				customized.albedo_color = tint if is_female_body else Color(0.68, 0.78, 0.9).lerp(tint, 0.34)
				if is_male_outfit:
					customized.emission_enabled = true
					customized.emission = accent
					customized.emission_energy_multiplier = 0.18
				mesh_instance.set_surface_override_material(surface_index, customized)
		for child in current.get_children():
			meshes.append(child)


func _load_selected_character() -> void:
	var config := ConfigFile.new()
	if config.load("user://fithub_arena.cfg") == OK:
		_selected_character_id = str(config.get_value("profile", "selected_character", "remy"))
		_appearance_by_style[0] = _appearance_index(str(config.get_value("profile", "appearance_remy", "default")))
		_appearance_by_style[1] = _appearance_index(str(config.get_value("profile", "appearance_ch02", "default")))
	_avatar_style = 1 if _selected_character_id == "ch02" else 0
	_selected_character_id = "ch02" if _avatar_style == 1 else "remy"
	_appearance_style = _appearance_by_style[_avatar_style]


func _appearance_index(appearance_id: String) -> int:
	var index := APPEARANCE_IDS.find(appearance_id)
	return maxi(index, 0)


func _save_selected_character() -> void:
	_selected_character_id = "ch02" if _avatar_style == 1 else "remy"
	var config := ConfigFile.new()
	config.load("user://fithub_arena.cfg")
	config.set_value("profile", "selected_character", _selected_character_id)
	config.set_value("profile", "appearance_remy", APPEARANCE_IDS[_appearance_by_style[0]])
	config.set_value("profile", "appearance_ch02", APPEARANCE_IDS[_appearance_by_style[1]])
	var result := config.save("user://fithub_arena.cfg")
	if result != OK:
		_show_toast("Could not save athlete selection")


func _open_character_showcase() -> void:
	if not is_instance_valid(_showcase_overlay):
		return
	_showcase_original_style = _avatar_style
	_showcase_original_appearances = _appearance_by_style.duplicate()
	_transition_overlay("athlete", _showcase_overlay, _showcase_panel, true)
	_transition_camera(5.8, 0.0, 0.22)
	_update_showcase_labels()


func _close_character_showcase(confirmed: bool) -> void:
	if not confirmed:
		_appearance_by_style = _showcase_original_appearances.duplicate()
		_preview_athlete(_showcase_original_style)
	else:
		_save_selected_character()
	if is_instance_valid(_showcase_overlay):
		_transition_overlay("athlete", _showcase_overlay, _showcase_panel, false)
	_transition_camera(CAMERA_DISTANCE_DEFAULT, 0.0, 0.28)
	if confirmed:
		_show_toast("%s ready in your lobby" % ("Ch02" if _avatar_style == 1 else "Remy"))


func _step_showcase(direction: int) -> void:
	_preview_athlete(wrapi(_avatar_style + direction, 0, 2))


func _rotate_showcase(direction: float) -> void:
	_camera_yaw += direction * PI / 4.0
	_update_camera()


func _update_showcase_labels() -> void:
	if not is_instance_valid(_showcase_name):
		return
	_showcase_name.text = "CH02  /  ATHLETE" if _avatar_style == 1 else "REMY  /  ATHLETE"
	_showcase_role.text = "MOBILITY SPECIALIST  ·  IDLE PREVIEW" if _avatar_style == 1 else "ARENA CHAMPION  ·  TRAINING IDLE"
	_update_appearance_controls()


func _update_appearance_controls() -> void:
	if is_instance_valid(_showcase_appearance_label):
		_showcase_appearance_label.text = "APPEARANCE  /  %s" % APPEARANCE_NAMES[_appearance_style]
	for index in range(_showcase_preset_buttons.size()):
		_set_button_highlight(_showcase_preset_buttons[index], index == _appearance_style)


func _transition_camera(distance: float, yaw: float, pitch: float) -> void:
	if not _motion_enabled:
		_camera_distance = distance
		_camera_yaw = yaw
		_camera_pitch = pitch
		_update_camera()
		return
	if _camera_tween != null and _camera_tween.is_running():
		_camera_tween.kill()
	_camera_tween = create_tween().set_parallel(true)
	_camera_tween.tween_property(self, "_camera_distance", distance, 0.32).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	_camera_tween.tween_property(self, "_camera_yaw", yaw, 0.32).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	_camera_tween.tween_property(self, "_camera_pitch", pitch, 0.32).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)


func _create_camera() -> void:
	_camera = Camera3D.new()
	_camera.name = "LobbyCamera"
	_camera.current = true
	_camera.fov = 42.0
	add_child(_camera)


func _update_camera() -> void:
	if not is_instance_valid(_camera):
		return
	var horizontal := cos(_camera_pitch) * _camera_distance
	_camera.position = CAMERA_TARGET + Vector3(
		sin(_camera_yaw) * horizontal,
		sin(_camera_pitch) * _camera_distance,
		cos(_camera_yaw) * horizontal
	)
	_camera.look_at(CAMERA_TARGET, Vector3.UP)


func _zoom_by(amount: float) -> void:
	_camera_distance = clampf(_camera_distance + amount, CAMERA_DISTANCE_MIN, CAMERA_DISTANCE_MAX)
	_update_camera()


func _reset_camera() -> void:
	_camera_yaw = 0.0
	_camera_pitch = 0.28
	_camera_distance = CAMERA_DISTANCE_DEFAULT
	_update_camera()


func _create_hud() -> void:
	var layer := CanvasLayer.new()
	layer.name = "LobbyHUD"
	add_child(layer)
	var root := Control.new()
	root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	layer.add_child(root)

	var header := PanelContainer.new()
	header.anchor_right = 1.0
	header.offset_left = 12.0
	header.offset_right = -12.0
	header.offset_top = 12.0
	header.offset_bottom = 80.0
	header.add_theme_stylebox_override("panel", _panel_style(Color(0.015, 0.055, 0.105, 0.9), Color("13bfff")))
	root.add_child(header)
	var header_row := HBoxContainer.new()
	header_row.add_theme_constant_override("separation", 10)
	header.add_child(header_row)
	var mark := Label.new()
	mark.text = "✦"
	mark.add_theme_font_size_override("font_size", 27)
	mark.add_theme_color_override("font_color", Color("ffba33"))
	header_row.add_child(mark)
	var titles := VBoxContainer.new()
	titles.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var title := Label.new()
	title.text = "DITENDRA"
	title.add_theme_font_size_override("font_size", 22)
	title.add_theme_color_override("font_color", Color("ecf8ff"))
	titles.add_child(title)
	var subtitle := Label.new()
	subtitle.text = "FITHUB ARENA  ·  LEVEL 25"
	subtitle.add_theme_font_size_override("font_size", 11)
	subtitle.add_theme_color_override("font_color", Color("ffcf58"))
	titles.add_child(subtitle)
	var level_progress := ProgressBar.new()
	level_progress.min_value = 0.0
	level_progress.max_value = 100.0
	level_progress.value = 64.0
	level_progress.show_percentage = false
	level_progress.custom_minimum_size = Vector2(112.0, 6.0)
	level_progress.add_theme_stylebox_override("background", _panel_style(Color("07172a"), Color("17496a")))
	level_progress.add_theme_stylebox_override("fill", _panel_style(Color("ffba33"), Color("ffe27b")))
	titles.add_child(level_progress)
	header_row.add_child(titles)
	var wallet_card := PanelContainer.new()
	wallet_card.custom_minimum_size = Vector2(142.0, 44.0)
	wallet_card.add_theme_stylebox_override("panel", _panel_style(Color(0.025, 0.09, 0.15, 0.96), Color("287caa")))
	var wallet := Label.new()
	wallet.text = "◉  4,850   ⚡ 100%"
	wallet.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	wallet.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	wallet.add_theme_font_size_override("font_size", 12)
	wallet.add_theme_color_override("font_color", Color("d9f4ff"))
	wallet_card.add_child(wallet)
	header_row.add_child(wallet_card)
	for tab_name in ["ATHLETE", "SOCIAL", "NUTRITION", "ACTIVITY LOG"]:
		var tab := _make_button(tab_name, tab_name == "SOCIAL")
		tab.custom_minimum_size.x = 106.0 if tab_name == "ACTIVITY LOG" else 94.0 if tab_name == "ATHLETE" else 88.0
		tab.add_theme_font_size_override("font_size", 12)
		if tab_name == "SOCIAL":
			_active_top_tab = tab
		if tab_name == "ATHLETE":
			tab.pressed.connect(_open_character_showcase)
		else:
			tab.pressed.connect(_select_top_tab.bind(tab, tab_name))
		header_row.add_child(tab)
	for tool in [["⚙", "Settings"], ["▥", "Training stats"], ["✉", "Messages"], ["♧ 1", "Notifications"]]:
		var utility := _make_button(str(tool[0]), false)
		utility.custom_minimum_size = Vector2(40.0, 40.0)
		utility.add_theme_font_size_override("font_size", 16)
		utility.tooltip_text = str(tool[1])
		match str(tool[1]):
			"Settings": utility.pressed.connect(_open_inventory_panel)
			"Training stats": utility.pressed.connect(_open_rank_panel)
			"Messages": utility.pressed.connect(_show_toast.bind("Friends are online in the Social panel"))
			"Notifications": utility.pressed.connect(_show_toast.bind("No new alerts"))
		header_row.add_child(utility)
	var online := Label.new()
	online.text = "● ONLINE"
	online.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	online.add_theme_font_size_override("font_size", 11)
	online.add_theme_color_override("font_color", Color("73f4c5"))
	header_row.add_child(online)

	var left_panel := _make_docked_panel(root, 0.0, 0.0, 0.0, 0.0, 12.0, 232.0, 94.0, 390.0, Color("13bfff"))
	var left_stack := VBoxContainer.new()
	left_stack.add_theme_constant_override("separation", 6)
	left_panel.add_child(left_stack)
	_add_panel_heading(left_stack, "✚  ARENA MENU", Color("7ddfff"))
	for entry in [["▣", "INVENTORY"], ["◉", "LUCKY SPINS"], ["★", "SEASON PASS"], ["◎", "MISSIONS"], ["▦", "EVENTS"]]:
		var nav := _make_button("%s   %s" % [entry[0], entry[1]], entry[1] == "INVENTORY")
		nav.custom_minimum_size = Vector2(182.0, 43.0)
		nav.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		nav.add_theme_font_size_override("font_size", 14)
		if entry[1] == "EVENTS":
			nav.pressed.connect(_open_events_panel)
		elif entry[1] == "MISSIONS":
			nav.pressed.connect(_open_missions_panel)
		elif entry[1] == "INVENTORY":
			nav.pressed.connect(_open_inventory_panel)
		elif entry[1] == "LUCKY SPINS":
			nav.pressed.connect(_open_spin_panel)
		elif entry[1] == "SEASON PASS":
			nav.pressed.connect(_open_pass_panel)
		else:
			nav.pressed.connect(_show_toast.bind("%s opened" % entry[1]))
		left_stack.add_child(nav)

	var right_panel := _make_docked_panel(root, 1.0, 1.0, 0.0, 0.0, -260.0, -12.0, 94.0, 426.0, Color("268cff"))
	var friends := VBoxContainer.new()
	friends.add_theme_constant_override("separation", 6)
	right_panel.add_child(friends)
	var friend_heading := HBoxContainer.new()
	var friend_title := Label.new()
	friend_title.text = "♟  FRIENDS"
	friend_title.add_theme_font_size_override("font_size", 12)
	friend_title.add_theme_color_override("font_color", Color("eafaff"))
	friend_title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	friend_heading.add_child(friend_title)
	var online_count := Label.new()
	online_count.text = "ONLINE 4/20"
	online_count.add_theme_font_size_override("font_size", 10)
	online_count.add_theme_color_override("font_color", Color("39f18b"))
	friend_heading.add_child(online_count)
	friends.add_child(friend_heading)
	for friend in [["RX", "RUXS", "ONLINE · LOBBY"], ["LT", "LIGHTROBOTY", "ONLINE · TRAINING"], ["RT", "R T I K", "ONLINE · RANKED"], ["MK", "MIKEY", "ONLINE · LOBBY"]]:
		var friend_button := _make_button("◈  %s     ›\n     ● %s" % [friend[1], friend[2]], false)
		friend_button.custom_minimum_size = Vector2(205.0, 46.0)
		friend_button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		friend_button.add_theme_font_size_override("font_size", 11)
		friend_button.pressed.connect(_show_toast.bind("Opening %s profile" % friend[1]))
		friends.add_child(friend_button)
	var rank := _make_button("🏆  FRIENDS LEADERBOARD\n       #1  ·  4,200 STEPS", true)
	rank.custom_minimum_size = Vector2(184.0, 52.0)
	rank.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	rank.add_theme_font_size_override("font_size", 11)
	rank.pressed.connect(_show_toast.bind("Friends leaderboard opened"))
	friends.add_child(rank)

	var progress_panel := _make_docked_panel(root, 0.5, 0.5, 1.0, 1.0, -226.0, 226.0, -160.0, -86.0, Color("13bfff"))
	var progress_stack := VBoxContainer.new()
	progress_stack.add_theme_constant_override("separation", 5)
	progress_panel.add_child(progress_stack)
	var step_text := Label.new()
	step_text.text = "♟  4,200 / 8,000 STEPS      ·      53%     ·     7 DAY STREAK"
	step_text.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	step_text.add_theme_font_size_override("font_size", 12)
	step_text.add_theme_color_override("font_color", Color("ecf8ff"))
	progress_stack.add_child(step_text)
	var step_bar := ProgressBar.new()
	step_bar.min_value = 0.0
	step_bar.max_value = 8000.0
	step_bar.value = 4200.0
	step_bar.show_percentage = false
	step_bar.custom_minimum_size.y = 12.0
	step_bar.add_theme_stylebox_override("background", _panel_style(Color("091a2d"), Color("17496a")))
	step_bar.add_theme_stylebox_override("fill", _panel_style(Color("10c9f4"), Color("37e9ff")))
	progress_stack.add_child(step_bar)

	var footer := PanelContainer.new()
	footer.anchor_top = 1.0
	footer.anchor_right = 1.0
	footer.anchor_bottom = 1.0
	footer.offset_left = 12.0
	footer.offset_right = -12.0
	footer.offset_top = -82.0
	footer.offset_bottom = -10.0
	footer.add_theme_stylebox_override("panel", _panel_style(Color(0.015, 0.055, 0.105, 0.94), Color("268cff")))
	root.add_child(footer)
	var footer_row := HBoxContainer.new()
	footer_row.add_theme_constant_override("separation", 5)
	footer.add_child(footer_row)
	for entry in [["▣", "VAULT"], ["⬡", "ARTIFACT GEAR"], ["⬢", "UPGRADE CORES"], ["✦", "RANK"], ["⚗", "RESEARCH"]]:
		var item := _make_button("%s  %s" % [entry[0], entry[1]], entry[1] == "RANK")
		item.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		item.custom_minimum_size = Vector2(70.0, 40.0)
		item.add_theme_font_size_override("font_size", 11)
		if entry[1] == "RANK":
			item.pressed.connect(_open_rank_panel)
		else:
			item.pressed.connect(_show_toast.bind("%s opened" % entry[1]))
		footer_row.add_child(item)
	_start_button = _make_button("➤  START WORKOUT  »", true)
	_start_button.custom_minimum_size = Vector2(224.0, 52.0)
	_start_button.add_theme_font_size_override("font_size", 14)
	_start_button.pressed.connect(_start_daily_workout)
	footer_row.add_child(_start_button)

	var camera_controls := HBoxContainer.new()
	camera_controls.anchor_left = 0.5
	camera_controls.anchor_right = 0.5
	camera_controls.anchor_top = 0.0
	camera_controls.anchor_bottom = 0.0
	camera_controls.offset_left = -130.0
	camera_controls.offset_right = 130.0
	camera_controls.offset_top = 86.0
	camera_controls.offset_bottom = 122.0
	camera_controls.alignment = BoxContainer.ALIGNMENT_CENTER
	camera_controls.add_theme_constant_override("separation", 5)
	root.add_child(camera_controls)
	var zoom_out := _make_button("−", false)
	zoom_out.custom_minimum_size.x = 42.0
	zoom_out.pressed.connect(_zoom_by.bind(1.5))
	camera_controls.add_child(zoom_out)
	var reset := _make_button("RESET VIEW", true)
	reset.custom_minimum_size.x = 98.0
	reset.pressed.connect(_reset_camera)
	camera_controls.add_child(reset)
	var zoom_in := _make_button("+", false)
	zoom_in.custom_minimum_size.x = 42.0
	zoom_in.pressed.connect(_zoom_by.bind(-1.5))
	camera_controls.add_child(zoom_in)

	_toast_label = Label.new()
	_toast_label.anchor_left = 0.5
	_toast_label.anchor_right = 0.5
	_toast_label.anchor_top = 1.0
	_toast_label.anchor_bottom = 1.0
	_toast_label.offset_left = -190.0
	_toast_label.offset_right = 190.0
	_toast_label.offset_top = -202.0
	_toast_label.offset_bottom = -170.0
	_toast_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_toast_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_toast_label.add_theme_font_size_override("font_size", 12)
	_toast_label.add_theme_color_override("font_color", Color("ffffff"))
	_toast_label.add_theme_stylebox_override("normal", _panel_style(Color(0.01, 0.08, 0.15, 0.96), Color("11c9f4")))
	_toast_label.visible = false
	root.add_child(_toast_label)
	_build_character_showcase(root)
	_build_events_panel(root)
	_build_missions_panel(root)
	_build_inventory_panel(root)
	_build_spin_panel(root)
	_build_pass_panel(root)
	_build_rank_panel(root)
	_build_workout_panel(root)


func _build_inventory_panel(parent: Control) -> void:
	_inventory_overlay = Control.new()
	_inventory_overlay.name = "InventoryPanel"
	_inventory_overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_inventory_overlay.visible = false
	_inventory_overlay.mouse_filter = Control.MOUSE_FILTER_STOP
	parent.add_child(_inventory_overlay)
	var dim := ColorRect.new()
	dim.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	dim.color = Color(0.005, 0.018, 0.048, 0.86)
	dim.mouse_filter = Control.MOUSE_FILTER_STOP
	_inventory_overlay.add_child(dim)

	var panel := PanelContainer.new()
	panel.anchor_left = 0.5
	panel.anchor_right = 0.5
	panel.anchor_top = 0.5
	panel.anchor_bottom = 0.5
	panel.offset_left = -370.0
	panel.offset_right = 370.0
	panel.offset_top = -218.0
	panel.offset_bottom = 218.0
	panel.custom_minimum_size = Vector2(740.0, 436.0)
	panel.pivot_offset = Vector2(370.0, 218.0)
	panel.add_theme_stylebox_override("panel", _panel_style(Color(0.008, 0.035, 0.075, 0.99), Color("13bfff")))
	_inventory_panel = panel
	_inventory_overlay.add_child(panel)

	var content := VBoxContainer.new()
	content.add_theme_constant_override("separation", 10)
	panel.add_child(content)
	var heading_row := HBoxContainer.new()
	var heading := Label.new()
	heading.text = "▣  INVENTORY / EQUIPMENT LOCKER"
	heading.add_theme_font_size_override("font_size", 18)
	heading.add_theme_color_override("font_color", Color("eafaff"))
	heading.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	heading.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	heading.mouse_filter = Control.MOUSE_FILTER_IGNORE
	heading_row.add_child(heading)
	_inventory_motion_button = _make_button("UI MOTION: FULL", false)
	_inventory_motion_button.custom_minimum_size = Vector2(142.0, 32.0)
	_inventory_motion_button.add_theme_font_size_override("font_size", 10)
	_inventory_motion_button.pressed.connect(_toggle_ui_motion)
	heading_row.add_child(_inventory_motion_button)
	var close := _make_button("✕  CLOSE", false)
	close.custom_minimum_size = Vector2(98.0, 32.0)
	close.pressed.connect(_close_inventory_panel)
	heading_row.add_child(close)
	content.add_child(heading_row)

	var filters := HBoxContainer.new()
	filters.add_theme_constant_override("separation", 6)
	_inventory_filter_buttons.clear()
	for category in ["ALL", "EQUIPMENT", "BOOSTS"]:
		var filter_button := _make_button(category, category == _inventory_filter)
		filter_button.custom_minimum_size = Vector2(112.0 if category != "EQUIPMENT" else 138.0, 30.0)
		filter_button.pressed.connect(_set_inventory_filter.bind(category))
		filters.add_child(filter_button)
		_inventory_filter_buttons.append(filter_button)
	content.add_child(filters)

	var body := HBoxContainer.new()
	body.add_theme_constant_override("separation", 12)
	body.size_flags_vertical = Control.SIZE_EXPAND_FILL
	content.add_child(body)
	var collection := VBoxContainer.new()
	collection.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	collection.add_theme_constant_override("separation", 8)
	body.add_child(collection)
	_inventory_grid = GridContainer.new()
	_inventory_grid.columns = 3
	_inventory_grid.add_theme_constant_override("h_separation", 8)
	_inventory_grid.add_theme_constant_override("v_separation", 8)
	_inventory_grid.size_flags_vertical = Control.SIZE_EXPAND_FILL
	collection.add_child(_inventory_grid)
	_inventory_summary = Label.new()
	_inventory_summary.text = "SAMPLE ITEMS  ·  SESSION ONLY"
	_inventory_summary.add_theme_font_size_override("font_size", 9)
	_inventory_summary.add_theme_color_override("font_color", Color("78aec7"))
	collection.add_child(_inventory_summary)

	var detail_card := PanelContainer.new()
	detail_card.custom_minimum_size = Vector2(246.0, 0.0)
	detail_card.add_theme_stylebox_override("panel", _panel_style(Color(0.02, 0.075, 0.12, 0.96), Color("286b91")))
	body.add_child(detail_card)
	var detail := VBoxContainer.new()
	detail.add_theme_constant_override("separation", 9)
	detail_card.add_child(detail)
	_inventory_details_icon = Label.new()
	_inventory_details_icon.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_inventory_details_icon.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_inventory_details_icon.custom_minimum_size.y = 84.0
	_inventory_details_icon.add_theme_font_size_override("font_size", 42)
	_inventory_details_icon.add_theme_color_override("font_color", Color("70eaff"))
	detail.add_child(_inventory_details_icon)
	_inventory_details_name = Label.new()
	_inventory_details_name.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_inventory_details_name.add_theme_font_size_override("font_size", 15)
	_inventory_details_name.add_theme_color_override("font_color", Color("effaff"))
	detail.add_child(_inventory_details_name)
	_inventory_details_category = Label.new()
	_inventory_details_category.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_inventory_details_category.add_theme_font_size_override("font_size", 10)
	_inventory_details_category.add_theme_color_override("font_color", Color("87cde7"))
	detail.add_child(_inventory_details_category)
	_inventory_details_rarity = Label.new()
	_inventory_details_rarity.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_inventory_details_rarity.add_theme_font_size_override("font_size", 12)
	detail.add_child(_inventory_details_rarity)
	_inventory_details_description = Label.new()
	_inventory_details_description.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_inventory_details_description.custom_minimum_size.y = 54.0
	_inventory_details_description.add_theme_font_size_override("font_size", 11)
	_inventory_details_description.add_theme_color_override("font_color", Color("c3dce9"))
	detail.add_child(_inventory_details_description)
	_inventory_details_ownership = Label.new()
	_inventory_details_ownership.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_inventory_details_ownership.add_theme_font_size_override("font_size", 9)
	_inventory_details_ownership.add_theme_color_override("font_color", Color("84dff2"))
	detail.add_child(_inventory_details_ownership)
	_inventory_equip_button = _make_button("EQUIP", true)
	_inventory_equip_button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_inventory_equip_button.pressed.connect(_toggle_inventory_equipped)
	detail.add_child(_inventory_equip_button)
	var note := Label.new()
	note.text = "DEMO ITEMS ONLY · NO REAL PURCHASES"
	note.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	note.add_theme_font_size_override("font_size", 8)
	note.add_theme_color_override("font_color", Color("7395a8"))
	detail.add_child(note)
	_refresh_inventory_grid()
	_update_inventory_details()


func _open_inventory_panel() -> void:
	if is_instance_valid(_inventory_overlay):
		_transition_overlay("inventory", _inventory_overlay, _inventory_panel, true)


func _close_inventory_panel() -> void:
	if is_instance_valid(_inventory_overlay):
		_transition_overlay("inventory", _inventory_overlay, _inventory_panel, false)


func _set_inventory_filter(category: String) -> void:
	_inventory_filter = category
	for button in _inventory_filter_buttons:
		_set_button_highlight(button, button.text == category)
	var visible_items := _filtered_inventory_items()
	if not visible_items.is_empty() and not _inventory_item_is_visible(_inventory_selected_id):
		_inventory_selected_id = str(visible_items[0]["id"])
	_refresh_inventory_grid()
	_update_inventory_details()


func _filtered_inventory_items() -> Array:
	var result: Array = []
	for item in INVENTORY_ITEMS:
		if _inventory_filter == "ALL" or str(item["category"]) == _inventory_filter:
			result.append(item)
	return result


func _inventory_item_is_visible(item_id: String) -> bool:
	for item in _filtered_inventory_items():
		if str(item["id"]) == item_id:
			return true
	return false


func _refresh_inventory_grid() -> void:
	if not is_instance_valid(_inventory_grid):
		return
	for child in _inventory_grid.get_children():
		child.queue_free()
	for item in _filtered_inventory_items():
		var item_id := str(item["id"])
		var selected := item_id == _inventory_selected_id
		var card := _make_button("%s\n%s\n%s" % [item["icon"], item["name"], item["rarity"]], selected)
		card.custom_minimum_size = Vector2(126.0, 91.0)
		card.add_theme_font_size_override("font_size", 10)
		card.add_theme_color_override("font_color", Color("07111f") if selected else Color("d9f4ff"))
		var accent: Color = item["accent"]
		if not selected:
			card.add_theme_stylebox_override("normal", _panel_style(Color(0.025, 0.09, 0.15, 0.98), accent))
		card.pressed.connect(_select_inventory_item.bind(item_id))
		_inventory_grid.add_child(card)
	if is_instance_valid(_inventory_summary):
		_inventory_summary.text = "%d ITEMS  ·  SAMPLE LOCKER  ·  SESSION ONLY" % _filtered_inventory_items().size()


func _select_inventory_item(item_id: String) -> void:
	_inventory_selected_id = item_id
	_refresh_inventory_grid()
	_update_inventory_details()


func _selected_inventory_item() -> Dictionary:
	for item in INVENTORY_ITEMS:
		if str(item["id"]) == _inventory_selected_id:
			return item
	return INVENTORY_ITEMS[0]


func _update_inventory_details() -> void:
	if not is_instance_valid(_inventory_details_name):
		return
	var item := _selected_inventory_item()
	var accent: Color = item["accent"]
	_inventory_details_icon.text = str(item["icon"])
	_inventory_details_icon.add_theme_color_override("font_color", accent)
	_inventory_details_name.text = str(item["name"])
	_inventory_details_category.text = str(item["category"])
	_inventory_details_rarity.text = "◆  %s" % str(item["rarity"])
	_inventory_details_rarity.add_theme_color_override("font_color", accent)
	_inventory_details_description.text = str(item["description"])
	_inventory_details_ownership.text = "BONUS COPIES THIS SESSION: %d" % int(_inventory_reward_counts.get(_inventory_selected_id, 0))
	var equipped := bool(_equipped_inventory_items.get(_inventory_selected_id, false))
	_inventory_equip_button.text = "✓  EQUIPPED" if equipped else "EQUIP ITEM"
	_set_button_highlight(_inventory_equip_button, equipped)


func _toggle_inventory_equipped() -> void:
	var equipped := not bool(_equipped_inventory_items.get(_inventory_selected_id, false))
	_equipped_inventory_items[_inventory_selected_id] = equipped
	_update_inventory_details()
	_show_toast("%s %s" % [str(_selected_inventory_item()["name"]), "equipped" if equipped else "unequipped"])


func _toggle_ui_motion() -> void:
	_motion_enabled = not _motion_enabled
	_inventory_motion_button.text = "UI MOTION: FULL" if _motion_enabled else "UI MOTION: REDUCED"
	_set_button_highlight(_inventory_motion_button, not _motion_enabled)
	if not _motion_enabled:
		for tween_value in _overlay_tweens.values():
			var overlay_tween: Tween = tween_value
			if overlay_tween.is_running():
				overlay_tween.kill()
		for overlay_key in ["athlete", "events", "missions", "inventory", "lucky_spin", "pass", "rank"]:
			var overlay: Control = _overlay_for_key(overlay_key)
			var panel: Control = _panel_for_key(overlay_key)
			if is_instance_valid(overlay) and is_instance_valid(panel):
				overlay.modulate.a = 1.0 if overlay.visible else 0.0
				panel.scale = Vector2.ONE
		if _camera_tween != null and _camera_tween.is_running():
			_camera_tween.kill()
		for button_id in _button_tweens:
			var button_tween: Tween = _button_tweens[button_id]
			if button_tween.is_running():
				button_tween.kill()
		_button_tweens.clear()
		for node in find_children("", "Button", true, false):
			(node as Button).scale = Vector2.ONE
		if _toast_tween != null and _toast_tween.is_running():
			_toast_tween.kill()
		if is_instance_valid(_toast_label):
			_toast_label.modulate.a = 1.0
	_show_toast("UI motion %s" % ("enabled" if _motion_enabled else "reduced"))


func _overlay_for_key(key: String) -> Control:
	match key:
		"athlete": return _showcase_overlay
		"events": return _events_overlay
		"missions": return _missions_overlay
		"inventory": return _inventory_overlay
		"lucky_spin": return _spin_overlay
		"pass": return _pass_overlay
		"rank": return _rank_overlay
	return null


func _panel_for_key(key: String) -> Control:
	match key:
		"athlete": return _showcase_panel
		"events": return _events_panel
		"missions": return _missions_panel
		"inventory": return _inventory_panel
		"lucky_spin": return _spin_panel
		"pass": return _pass_panel
		"rank": return _rank_panel
	return null


func _build_spin_panel(parent: Control) -> void:
	_spin_overlay = Control.new()
	_spin_overlay.name = "LuckySpinPanel"
	_spin_overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_spin_overlay.visible = false
	_spin_overlay.mouse_filter = Control.MOUSE_FILTER_STOP
	parent.add_child(_spin_overlay)
	var dim := ColorRect.new()
	dim.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	dim.color = Color(0.004, 0.014, 0.04, 0.88)
	dim.mouse_filter = Control.MOUSE_FILTER_STOP
	_spin_overlay.add_child(dim)

	var panel := PanelContainer.new()
	panel.anchor_left = 0.5
	panel.anchor_right = 0.5
	panel.anchor_top = 0.5
	panel.anchor_bottom = 0.5
	panel.offset_left = -370.0
	panel.offset_right = 370.0
	panel.offset_top = -226.0
	panel.offset_bottom = 226.0
	panel.custom_minimum_size = Vector2(740.0, 452.0)
	panel.pivot_offset = Vector2(370.0, 226.0)
	panel.add_theme_stylebox_override("panel", _panel_style(Color(0.008, 0.035, 0.075, 0.99), Color("13bfff")))
	_spin_panel = panel
	_spin_overlay.add_child(panel)

	var content := VBoxContainer.new()
	content.add_theme_constant_override("separation", 8)
	panel.add_child(content)
	var heading_row := HBoxContainer.new()
	var heading := Label.new()
	heading.text = "✦  LUCKY SPINS / FREE DEMO REWARDS"
	heading.add_theme_font_size_override("font_size", 18)
	heading.add_theme_color_override("font_color", Color("eafaff"))
	heading.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	heading.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	heading.mouse_filter = Control.MOUSE_FILTER_IGNORE
	heading_row.add_child(heading)
	_spin_close_button = _make_button("✕  CLOSE", false)
	_spin_close_button.custom_minimum_size = Vector2(98.0, 32.0)
	_spin_close_button.pressed.connect(_close_spin_panel)
	heading_row.add_child(_spin_close_button)
	content.add_child(heading_row)

	var body := HBoxContainer.new()
	body.add_theme_constant_override("separation", 12)
	body.size_flags_vertical = Control.SIZE_EXPAND_FILL
	content.add_child(body)
	var reward_legend := VBoxContainer.new()
	reward_legend.custom_minimum_size.x = 270.0
	reward_legend.add_theme_constant_override("separation", 5)
	body.add_child(reward_legend)
	var legend_heading := Label.new()
	legend_heading.text = "SAMPLE PRIZE ODDS"
	legend_heading.add_theme_font_size_override("font_size", 11)
	legend_heading.add_theme_color_override("font_color", Color("80def8"))
	reward_legend.add_child(legend_heading)
	for index in SPIN_REWARDS.size():
		var reward: Dictionary = SPIN_REWARDS[index]
		var line := Label.new()
		line.text = "%d   %s   ·   %d%%" % [index + 1, reward["name"], int(reward["weight"])]
		line.add_theme_font_size_override("font_size", 10)
		line.add_theme_color_override("font_color", reward["accent"])
		reward_legend.add_child(line)
	var odds_note := Label.new()
	odds_note.text = "Local sample odds · no purchase or server"
	odds_note.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	odds_note.add_theme_font_size_override("font_size", 8)
	odds_note.add_theme_color_override("font_color", Color("7b9eb0"))
	reward_legend.add_child(odds_note)

	var wheel_holder := Control.new()
	wheel_holder.custom_minimum_size = Vector2(286.0, 286.0)
	wheel_holder.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	body.add_child(wheel_holder)
	_spin_wheel = RewardWheel.new()
	_spin_wheel.name = "RewardWheel"
	_spin_wheel.custom_minimum_size = Vector2(270.0, 270.0)
	_spin_wheel.anchor_left = 0.5
	_spin_wheel.anchor_right = 0.5
	_spin_wheel.anchor_top = 0.5
	_spin_wheel.anchor_bottom = 0.5
	_spin_wheel.offset_left = -135.0
	_spin_wheel.offset_right = 135.0
	_spin_wheel.offset_top = -135.0
	_spin_wheel.offset_bottom = 135.0
	wheel_holder.add_child(_spin_wheel)
	var pointer := Label.new()
	pointer.text = "▼"
	pointer.anchor_left = 0.5
	pointer.anchor_right = 0.5
	pointer.offset_left = -12.0
	pointer.offset_right = 12.0
	pointer.offset_top = -1.0
	pointer.offset_bottom = 25.0
	pointer.add_theme_font_size_override("font_size", 21)
	pointer.add_theme_color_override("font_color", Color("ffcf58"))
	pointer.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	pointer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	wheel_holder.add_child(pointer)

	var status_row := HBoxContainer.new()
	status_row.add_theme_constant_override("separation", 12)
	_spin_count_label = Label.new()
	_spin_count_label.add_theme_font_size_override("font_size", 11)
	_spin_count_label.add_theme_color_override("font_color", Color("ffcf58"))
	_spin_count_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	status_row.add_child(_spin_count_label)
	_spin_balance_label = Label.new()
	_spin_balance_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	_spin_balance_label.add_theme_font_size_override("font_size", 10)
	_spin_balance_label.add_theme_color_override("font_color", Color("79e8ff"))
	status_row.add_child(_spin_balance_label)
	content.add_child(status_row)

	_spin_result_label = Label.new()
	_spin_result_label.text = "THREE FREE DEMONSTRATION SPINS"
	_spin_result_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_spin_result_label.add_theme_font_size_override("font_size", 12)
	_spin_result_label.add_theme_color_override("font_color", Color("dff8ff"))
	content.add_child(_spin_result_label)
	_spin_button = _make_button("SPIN FREE  ·  3 LEFT", true)
	_spin_button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_spin_button.custom_minimum_size.y = 38.0
	_spin_button.pressed.connect(_spin_for_reward)
	content.add_child(_spin_button)
	_update_spin_labels()


func _open_spin_panel() -> void:
	if is_instance_valid(_spin_overlay):
		_update_spin_labels()
		_transition_overlay("lucky_spin", _spin_overlay, _spin_panel, true)


func _close_spin_panel() -> void:
	if _spin_in_progress or not is_instance_valid(_spin_overlay):
		return
	_transition_overlay("lucky_spin", _spin_overlay, _spin_panel, false)


func _update_spin_labels() -> void:
	if not is_instance_valid(_spin_count_label):
		return
	_spin_count_label.text = "FREE SPINS LEFT: %d" % _spin_count
	_spin_balance_label.text = "SESSION  ·  %d XP   /   %d COINS" % [_session_xp, _session_coins]
	_spin_button.text = "SPIN FREE  ·  %d LEFT" % _spin_count if _spin_count > 0 else "NO FREE SPINS LEFT"
	_spin_button.disabled = _spin_count <= 0 or _spin_in_progress


func _choose_spin_reward(roll: float = -1.0) -> int:
	var total_weight := 0.0
	for reward in SPIN_REWARDS:
		total_weight += float(reward["weight"])
	var sample := _rng.randf() if roll < 0.0 else clampf(roll, 0.0, 0.999999)
	var threshold := sample * total_weight
	var cumulative := 0.0
	for index in SPIN_REWARDS.size():
		cumulative += float(SPIN_REWARDS[index]["weight"])
		if threshold < cumulative:
			return index
	return SPIN_REWARDS.size() - 1


func _spin_for_reward() -> void:
	if _spin_in_progress:
		return
	if _spin_count <= 0:
		_show_toast("No free demo spins remain")
		return
	_spin_in_progress = true
	_spin_count -= 1
	var reward_index := _choose_spin_reward()
	var reward: Dictionary = SPIN_REWARDS[reward_index]
	var total_weight := 0.0
	var before_weight := 0.0
	for index in SPIN_REWARDS.size():
		var weight := float(SPIN_REWARDS[index]["weight"])
		total_weight += weight
		if index < reward_index:
			before_weight += weight
	var reward_fraction := (before_weight + float(reward["weight"]) * 0.5) / total_weight
	var delta := fposmod(-reward_fraction * TAU - _spin_wheel.rotation, TAU)
	var target_rotation := _spin_wheel.rotation + TAU * 4.0 + delta
	_spin_button.disabled = true
	_spin_close_button.disabled = true
	_spin_count_label.text = "SPINNING  ·  %d FREE SPINS AFTER THIS" % _spin_count
	_spin_result_label.text = "THE WHEEL IS IN MOTION…"
	_spin_result_label.add_theme_color_override("font_color", Color("dff8ff"))
	if _motion_enabled:
		_spin_tween = create_tween()
		_spin_tween.tween_property(_spin_wheel, "rotation", target_rotation, 2.4).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
		await _spin_tween.finished
	else:
		_spin_wheel.rotation = target_rotation
	_apply_spin_reward(reward)
	_spin_in_progress = false
	_spin_close_button.disabled = false
	_spin_result_label.text = "REWARD UNLOCKED  ·  %s" % reward["name"]
	_spin_result_label.add_theme_color_override("font_color", reward["accent"])
	_update_spin_labels()
	_show_toast("Lucky spin: %s" % reward["name"])


func _apply_spin_reward(reward: Dictionary) -> void:
	match str(reward["type"]):
		"XP":
			_session_xp += int(reward["amount"])
		"COINS":
			_session_coins += int(reward["amount"])
		"ITEM":
			var item_id := str(reward["id"])
			_inventory_reward_counts[item_id] = int(_inventory_reward_counts.get(item_id, 0)) + int(reward["amount"])
			if _inventory_selected_id == item_id:
				_update_inventory_details()
	if is_instance_valid(_pass_overlay):
		_update_pass_panel(true)
	_update_rank_panel(true)


func _build_pass_panel(parent: Control) -> void:
	_pass_overlay = Control.new()
	_pass_overlay.name = "SeasonPassPanel"
	_pass_overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_pass_overlay.visible = false
	_pass_overlay.mouse_filter = Control.MOUSE_FILTER_STOP
	parent.add_child(_pass_overlay)
	var dim := ColorRect.new()
	dim.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	dim.color = Color(0.004, 0.014, 0.04, 0.88)
	dim.mouse_filter = Control.MOUSE_FILTER_STOP
	_pass_overlay.add_child(dim)

	var panel := PanelContainer.new()
	panel.anchor_left = 0.5
	panel.anchor_right = 0.5
	panel.anchor_top = 0.5
	panel.anchor_bottom = 0.5
	panel.offset_left = -370.0
	panel.offset_right = 370.0
	panel.offset_top = -226.0
	panel.offset_bottom = 226.0
	panel.custom_minimum_size = Vector2(740.0, 452.0)
	panel.pivot_offset = Vector2(370.0, 226.0)
	panel.add_theme_stylebox_override("panel", _panel_style(Color(0.008, 0.035, 0.075, 0.99), Color("13bfff")))
	_pass_panel = panel
	_pass_overlay.add_child(panel)
	var content := VBoxContainer.new()
	content.add_theme_constant_override("separation", 9)
	panel.add_child(content)

	var heading_row := HBoxContainer.new()
	var heading := Label.new()
	heading.text = "✦  ATHLETE PROGRESSION / FREE DEMO PASS"
	heading.add_theme_font_size_override("font_size", 18)
	heading.add_theme_color_override("font_color", Color("eafaff"))
	heading.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	heading.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	heading.mouse_filter = Control.MOUSE_FILTER_IGNORE
	heading_row.add_child(heading)
	var close := _make_button("✕  CLOSE", false)
	close.custom_minimum_size = Vector2(98.0, 32.0)
	close.pressed.connect(_close_pass_panel)
	heading_row.add_child(close)
	content.add_child(heading_row)

	_pass_current_level_label = Label.new()
	_pass_current_level_label.add_theme_font_size_override("font_size", 11)
	_pass_current_level_label.add_theme_color_override("font_color", Color("ffcf58"))
	content.add_child(_pass_current_level_label)
	_pass_progress = ProgressBar.new()
	_pass_progress.min_value = 0.0
	_pass_progress.max_value = 100.0
	_pass_progress.show_percentage = false
	_pass_progress.custom_minimum_size.y = 14.0
	_pass_progress.add_theme_stylebox_override("background", _panel_style(Color("07172a"), Color("17496a")))
	_pass_progress.add_theme_stylebox_override("fill", _panel_style(Color("10c9f4"), Color("37e9ff")))
	content.add_child(_pass_progress)
	_pass_progress_label = Label.new()
	_pass_progress_label.add_theme_font_size_override("font_size", 9)
	_pass_progress_label.add_theme_color_override("font_color", Color("8dddf3"))
	_pass_progress_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	content.add_child(_pass_progress_label)

	var body := HBoxContainer.new()
	body.add_theme_constant_override("separation", 12)
	body.size_flags_vertical = Control.SIZE_EXPAND_FILL
	content.add_child(body)
	var tier_column := VBoxContainer.new()
	tier_column.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	tier_column.add_theme_constant_override("separation", 6)
	body.add_child(tier_column)
	var tier_heading := Label.new()
	tier_heading.text = "FREE REWARD TRACK  ·  SELECT A LEVEL"
	tier_heading.add_theme_font_size_override("font_size", 10)
	tier_heading.add_theme_color_override("font_color", Color("80def8"))
	tier_column.add_child(tier_heading)
	_pass_tier_grid = GridContainer.new()
	_pass_tier_grid.columns = 1
	_pass_tier_grid.add_theme_constant_override("h_separation", 7)
	_pass_tier_grid.add_theme_constant_override("v_separation", 5)
	_pass_tier_grid.size_flags_vertical = Control.SIZE_EXPAND_FILL
	tier_column.add_child(_pass_tier_grid)
	_pass_tier_buttons.clear()
	for index in PASS_TIERS.size():
		var reward: Dictionary = PASS_TIERS[index]
		var tier_button := _make_button("LEVEL %02d  ·  %s" % [index + 1, reward["reward"]], index == _pass_selected_tier)
		tier_button.custom_minimum_size = Vector2(130.0, 42.0)
		tier_button.add_theme_font_size_override("font_size", 10)
		tier_button.pressed.connect(_select_pass_tier.bind(index))
		_pass_tier_grid.add_child(tier_button)
		_pass_tier_buttons.append(tier_button)

	var detail_card := PanelContainer.new()
	detail_card.custom_minimum_size = Vector2(230.0, 0.0)
	detail_card.add_theme_stylebox_override("panel", _panel_style(Color(0.02, 0.075, 0.12, 0.96), Color("286b91")))
	body.add_child(detail_card)
	var detail := VBoxContainer.new()
	detail.add_theme_constant_override("separation", 12)
	detail_card.add_child(detail)
	_pass_detail_tier = Label.new()
	_pass_detail_tier.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_pass_detail_tier.add_theme_font_size_override("font_size", 16)
	_pass_detail_tier.add_theme_color_override("font_color", Color("ffcf58"))
	detail.add_child(_pass_detail_tier)
	_pass_free_reward = Label.new()
	_pass_free_reward.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_pass_free_reward.add_theme_font_size_override("font_size", 12)
	_pass_free_reward.add_theme_color_override("font_color", Color("86eaff"))
	detail.add_child(_pass_free_reward)
	_pass_reward_status = Label.new()
	_pass_reward_status.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_pass_reward_status.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_pass_reward_status.add_theme_font_size_override("font_size", 10)
	_pass_reward_status.add_theme_color_override("font_color", Color("b999eb"))
	detail.add_child(_pass_reward_status)
	_pass_claim_button = _make_button("CLAIM FREE REWARD", true)
	_pass_claim_button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_pass_claim_button.pressed.connect(_claim_pass_reward)
	detail.add_child(_pass_claim_button)
	_pass_demo_xp_button = _make_button("+100 DEMO XP", false)
	_pass_demo_xp_button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_pass_demo_xp_button.pressed.connect(_add_demo_pass_xp)
	detail.add_child(_pass_demo_xp_button)
	_pass_note = Label.new()
	_pass_note.text = "SESSION-ONLY DEMO\nNo paid unlocks. XP and claims reset when you restart."
	_pass_note.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_pass_note.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_pass_note.add_theme_font_size_override("font_size", 9)
	_pass_note.add_theme_color_override("font_color", Color("85a8b9"))
	detail.add_child(_pass_note)
	_update_pass_panel()


func _open_pass_panel() -> void:
	if is_instance_valid(_pass_overlay):
		_transition_overlay("pass", _pass_overlay, _pass_panel, true)
		_update_pass_panel(true)


func _close_pass_panel() -> void:
	if is_instance_valid(_pass_overlay):
		_transition_overlay("pass", _pass_overlay, _pass_panel, false)


func _select_pass_tier(index: int) -> void:
	_pass_selected_tier = clampi(index, 0, PASS_TIERS.size() - 1)
	_update_pass_panel()


func _pass_level_for_xp(total_xp: int) -> int:
	var level := 1
	for index in range(1, PASS_TIERS.size()):
		if total_xp >= int(PASS_TIERS[index]["required_xp"]):
			level = index + 1
		else:
			break
	return level


func _update_pass_panel(animate_progress: bool = false) -> void:
	if not is_instance_valid(_pass_detail_tier):
		return
	var level := _pass_level_for_xp(_session_xp)
	var current_index := level - 1
	_pass_current_level_label.text = "ATHLETE LEVEL %02d  ·  SESSION XP %d" % [level, _session_xp]
	var progress_percent := 100.0
	if level < PASS_TIERS.size():
		var start_xp := int(PASS_TIERS[current_index]["required_xp"])
		var next_xp := int(PASS_TIERS[level]["required_xp"])
		var progress_xp := _session_xp - start_xp
		progress_percent = clampf(float(progress_xp) / float(next_xp - start_xp) * 100.0, 0.0, 100.0)
		_pass_progress_label.text = "%d / %d XP TO LEVEL %02d" % [progress_xp, next_xp - start_xp, level + 1]
	else:
		_pass_progress_label.text = "MAX LEVEL REACHED  ·  TOTAL SESSION XP %d" % _session_xp
	if animate_progress and _motion_enabled and is_instance_valid(_pass_overlay) and _pass_overlay.visible:
		if _pass_progress_tween != null and _pass_progress_tween.is_running():
			_pass_progress_tween.kill()
		_pass_progress_tween = create_tween()
		_pass_progress_tween.tween_property(_pass_progress, "value", progress_percent, 0.32).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	else:
		_pass_progress.value = progress_percent
	for index in _pass_tier_buttons.size():
		var button := _pass_tier_buttons[index]
		var reward: Dictionary = PASS_TIERS[index]
		var claimed := bool(_pass_claimed.get(index, false))
		var available := _session_xp >= int(reward["required_xp"])
		var state := "CLAIMED" if claimed else "AVAILABLE" if available else "LOCKED  ·  %d XP" % int(reward["required_xp"])
		button.text = "LEVEL %02d  ·  %s\n%s" % [index + 1, reward["reward"], state]
		_set_button_highlight(button, index == _pass_selected_tier)
	var selected: Dictionary = PASS_TIERS[_pass_selected_tier]
	var selected_claimed := bool(_pass_claimed.get(_pass_selected_tier, false))
	var selected_available := _session_xp >= int(selected["required_xp"])
	_pass_detail_tier.text = "LEVEL %02d  ·  %s" % [_pass_selected_tier + 1, "CLAIMED" if selected_claimed else "AVAILABLE" if selected_available else "LOCKED"]
	_pass_detail_tier.add_theme_color_override("font_color", selected["accent"])
	_pass_free_reward.text = "FREE REWARD\n%s" % str(selected["reward"])
	_pass_reward_status.text = "Requires %d total session XP." % int(selected["required_xp"])
	_pass_claim_button.text = "CLAIMED" if selected_claimed else "CLAIM FREE REWARD" if selected_available else "LOCKED"
	_pass_claim_button.disabled = selected_claimed or not selected_available
	_set_button_highlight(_pass_claim_button, selected_available and not selected_claimed)
	_pass_demo_xp_button.disabled = _session_xp >= int(PASS_TIERS.back()["required_xp"])


func _claim_pass_reward() -> void:
	var reward: Dictionary = PASS_TIERS[_pass_selected_tier]
	if bool(_pass_claimed.get(_pass_selected_tier, false)):
		_show_toast("That level reward is already claimed")
		return
	if _session_xp < int(reward["required_xp"]):
		_show_toast("Earn more demo XP to unlock this reward")
		return
	_pass_claimed[_pass_selected_tier] = true
	var claimed_level := _pass_selected_tier + 1
	if str(reward["type"]) == "COINS":
		_session_coins += int(reward["amount"])
	else:
		var item_id := str(reward["id"])
		_inventory_reward_counts[item_id] = int(_inventory_reward_counts.get(item_id, 0)) + int(reward["amount"])
		if is_instance_valid(_inventory_details_ownership):
			_update_inventory_details()
	_update_pass_panel(true)
	if is_instance_valid(_spin_balance_label):
		_update_spin_labels()
	_show_toast("Level %d reward claimed: %s" % [claimed_level, reward["reward"]])


func _add_demo_pass_xp() -> void:
	if _session_xp >= int(PASS_TIERS.back()["required_xp"]):
		_show_toast("Maximum demo level reached")
		return
	_session_xp += 100
	_update_pass_panel(true)
	_update_rank_panel(true)
	if is_instance_valid(_spin_balance_label):
		_update_spin_labels()
	_show_toast("Added 100 test XP to this session")


func _build_rank_panel(parent: Control) -> void:
	_rank_overlay = Control.new()
	_rank_overlay.name = "RankPanel"
	_rank_overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_rank_overlay.visible = false
	_rank_overlay.mouse_filter = Control.MOUSE_FILTER_STOP
	parent.add_child(_rank_overlay)
	var dim := ColorRect.new()
	dim.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	dim.color = Color(0.004, 0.014, 0.04, 0.88)
	dim.mouse_filter = Control.MOUSE_FILTER_STOP
	_rank_overlay.add_child(dim)

	var panel := PanelContainer.new()
	panel.anchor_left = 0.5
	panel.anchor_right = 0.5
	panel.anchor_top = 0.5
	panel.anchor_bottom = 0.5
	panel.offset_left = -330.0
	panel.offset_right = 330.0
	panel.offset_top = -218.0
	panel.offset_bottom = 218.0
	panel.custom_minimum_size = Vector2(660.0, 436.0)
	panel.pivot_offset = Vector2(330.0, 218.0)
	panel.add_theme_stylebox_override("panel", _panel_style(Color(0.008, 0.035, 0.075, 0.99), Color("13bfff")))
	_rank_panel = panel
	_rank_overlay.add_child(panel)
	var content := VBoxContainer.new()
	content.add_theme_constant_override("separation", 10)
	panel.add_child(content)
	var header := HBoxContainer.new()
	var title := Label.new()
	title.text = "✦  ARENA RANKINGS"
	title.add_theme_font_size_override("font_size", 19)
	title.add_theme_color_override("font_color", Color("eafaff"))
	title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	title.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	header.add_child(title)
	var close := _make_button("✕  CLOSE", false)
	close.custom_minimum_size = Vector2(98.0, 32.0)
	close.pressed.connect(_close_rank_panel)
	header.add_child(close)
	content.add_child(header)
	var note := Label.new()
	note.text = "LOCAL DEMO LEADERBOARD  ·  SAMPLE SCORES  ·  RESETS WHEN YOU RESTART"
	note.add_theme_font_size_override("font_size", 9)
	note.add_theme_color_override("font_color", Color("85a8b9"))
	content.add_child(note)
	var current := PanelContainer.new()
	current.add_theme_stylebox_override("panel", _panel_style(Color(0.02, 0.075, 0.12, 0.96), Color("286b91")))
	content.add_child(current)
	var current_stack := VBoxContainer.new()
	current_stack.add_theme_constant_override("separation", 5)
	current.add_child(current_stack)
	_rank_tier_label = Label.new()
	_rank_tier_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_rank_tier_label.add_theme_font_size_override("font_size", 20)
	current_stack.add_child(_rank_tier_label)
	_rank_score_label = Label.new()
	_rank_score_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_rank_score_label.add_theme_font_size_override("font_size", 11)
	_rank_score_label.add_theme_color_override("font_color", Color("d9f4ff"))
	current_stack.add_child(_rank_score_label)
	_rank_progress = ProgressBar.new()
	_rank_progress.min_value = 0.0
	_rank_progress.max_value = 100.0
	_rank_progress.show_percentage = false
	_rank_progress.custom_minimum_size.y = 12.0
	_rank_progress.add_theme_stylebox_override("background", _panel_style(Color("07172a"), Color("17496a")))
	_rank_progress.add_theme_stylebox_override("fill", _panel_style(Color("10c9f4"), Color("37e9ff")))
	current_stack.add_child(_rank_progress)
	_rank_progress_label = Label.new()
	_rank_progress_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_rank_progress_label.add_theme_font_size_override("font_size", 9)
	_rank_progress_label.add_theme_color_override("font_color", Color("8dddf3"))
	current_stack.add_child(_rank_progress_label)
	var list_title := Label.new()
	list_title.text = "FRIENDS LEADERBOARD"
	list_title.add_theme_font_size_override("font_size", 11)
	list_title.add_theme_color_override("font_color", Color("80def8"))
	content.add_child(list_title)
	_rank_list = VBoxContainer.new()
	_rank_list.add_theme_constant_override("separation", 5)
	content.add_child(_rank_list)
	_update_rank_panel()


func _rank_tier_index_for_xp(total_xp: int) -> int:
	var tier_index := 0
	for index in range(1, RANK_TIERS.size()):
		if total_xp >= int(RANK_TIERS[index]["required_xp"]):
			tier_index = index
		else:
			break
	return tier_index


func _update_rank_panel(animate_progress: bool = false) -> void:
	if not is_instance_valid(_rank_tier_label):
		return
	var tier_index := _rank_tier_index_for_xp(_session_xp)
	var tier: Dictionary = RANK_TIERS[tier_index]
	_rank_tier_label.text = "✦  %s DIVISION" % str(tier["name"])
	_rank_tier_label.add_theme_color_override("font_color", tier["accent"])
	_rank_score_label.text = "YOUR SESSION SCORE  ·  %d XP" % _session_xp
	var progress_percent := 100.0
	if tier_index < RANK_TIERS.size() - 1:
		var tier_start := int(tier["required_xp"])
		var next_tier: Dictionary = RANK_TIERS[tier_index + 1]
		var tier_span := int(next_tier["required_xp"]) - tier_start
		progress_percent = clampf(float(_session_xp - tier_start) / float(tier_span) * 100.0, 0.0, 100.0)
		_rank_progress_label.text = "%d / %d XP  ·  NEXT: %s" % [_session_xp - tier_start, tier_span, str(next_tier["name"])]
	else:
		_rank_progress_label.text = "TOP DIVISION REACHED  ·  %d SESSION XP" % _session_xp
	if animate_progress and _motion_enabled and _rank_overlay.visible:
		_rank_progress.value = progress_percent
	else:
		_rank_progress.value = progress_percent
	var players: Array[Dictionary] = []
	for sample in RANK_SAMPLE_PLAYERS:
		players.append(sample.duplicate())
	players.append({"name": "YOU", "score": _session_xp, "avatar": "★", "is_user": true})
	players.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return int(a["score"]) > int(b["score"]))
	for child in _rank_list.get_children():
		child.queue_free()
	for index in players.size():
		var player: Dictionary = players[index]
		var accent: Color = Color("ffcf58") if bool(player.get("is_user", false)) else Color("55caff")
		var row := _make_button("%02d    %s     ·     %d XP" % [index + 1, str(player["name"]), int(player["score"])], bool(player.get("is_user", false)))
		row.custom_minimum_size = Vector2(0.0, 34.0)
		row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		row.add_theme_color_override("font_color", accent if bool(player.get("is_user", false)) else Color("d9f4ff"))
		row.add_theme_font_size_override("font_size", 11)
		row.pressed.connect(_show_toast.bind("Sample leaderboard entry · no player profile connected"))
		_rank_list.add_child(row)


func _open_rank_panel() -> void:
	if is_instance_valid(_rank_overlay):
		_update_rank_panel()
		_transition_overlay("rank", _rank_overlay, _rank_panel, true)


func _close_rank_panel() -> void:
	if is_instance_valid(_rank_overlay):
		_transition_overlay("rank", _rank_overlay, _rank_panel, false)


func _build_events_panel(parent: Control) -> void:
	_events_overlay = Control.new()
	_events_overlay.name = "EventsPanel"
	_events_overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_events_overlay.visible = false
	_events_overlay.mouse_filter = Control.MOUSE_FILTER_STOP
	parent.add_child(_events_overlay)

	var dim := ColorRect.new()
	dim.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	dim.color = Color(0.005, 0.018, 0.048, 0.82)
	dim.mouse_filter = Control.MOUSE_FILTER_STOP
	_events_overlay.add_child(dim)

	var panel := PanelContainer.new()
	panel.anchor_left = 0.5
	panel.anchor_right = 0.5
	panel.anchor_top = 0.5
	panel.anchor_bottom = 0.5
	panel.offset_left = -306.0
	panel.offset_right = 306.0
	panel.offset_top = -220.0
	panel.offset_bottom = 220.0
	panel.custom_minimum_size = Vector2(612.0, 440.0)
	panel.pivot_offset = Vector2(306.0, 220.0)
	panel.add_theme_stylebox_override("panel", _panel_style(Color(0.01, 0.045, 0.09, 0.98), Color("13bfff")))
	_events_panel = panel
	_events_overlay.add_child(panel)

	var content := VBoxContainer.new()
	content.add_theme_constant_override("separation", 11)
	panel.add_child(content)
	var header := HBoxContainer.new()
	var heading := Label.new()
	heading.text = "✦  ARENA EVENTS"
	heading.add_theme_font_size_override("font_size", 19)
	heading.add_theme_color_override("font_color", Color("eafaff"))
	heading.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	heading.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	heading.mouse_filter = Control.MOUSE_FILTER_IGNORE
	heading.custom_minimum_size.y = 28.0
	var close := _make_button("✕  CLOSE", false)
	close.custom_minimum_size = Vector2(110.0, 34.0)
	close.pressed.connect(_close_events_panel)
	var header_spacer := Control.new()
	header_spacer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	header.add_child(heading)
	header.add_child(header_spacer)
	header.add_child(close)
	content.add_child(header)

	_event_banner = PanelContainer.new()
	_event_banner.custom_minimum_size.y = 82.0
	content.add_child(_event_banner)
	var banner_label := Label.new()
	banner_label.text = "LIMITED-TIME CHALLENGE  /  MOVE TO EARN"
	banner_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	banner_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	banner_label.add_theme_font_size_override("font_size", 16)
	banner_label.add_theme_color_override("font_color", Color("f0fcff"))
	_event_banner.add_child(banner_label)

	_event_eyebrow = Label.new()
	_event_eyebrow.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_event_eyebrow.add_theme_font_size_override("font_size", 10)
	_event_eyebrow.add_theme_color_override("font_color", Color("82dff8"))
	content.add_child(_event_eyebrow)
	_event_title = Label.new()
	_event_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_event_title.add_theme_font_size_override("font_size", 27)
	_event_title.add_theme_color_override("font_color", Color("ffcf58"))
	content.add_child(_event_title)
	_event_description = Label.new()
	_event_description.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_event_description.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_event_description.custom_minimum_size.y = 40.0
	_event_description.add_theme_font_size_override("font_size", 12)
	_event_description.add_theme_color_override("font_color", Color("c5e9f7"))
	content.add_child(_event_description)

	var reward := PanelContainer.new()
	reward.add_theme_stylebox_override("panel", _panel_style(Color(0.025, 0.12, 0.18, 0.88), Color("287caa")))
	content.add_child(reward)
	_event_reward = Label.new()
	_event_reward.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_event_reward.add_theme_font_size_override("font_size", 13)
	_event_reward.add_theme_color_override("font_color", Color("72edff"))
	reward.add_child(_event_reward)

	var progress_heading := Label.new()
	progress_heading.text = "YOUR EVENT PROGRESS"
	progress_heading.add_theme_font_size_override("font_size", 10)
	progress_heading.add_theme_color_override("font_color", Color("85dcff"))
	content.add_child(progress_heading)
	_event_progress = ProgressBar.new()
	_event_progress.min_value = 0.0
	_event_progress.max_value = 100.0
	_event_progress.show_percentage = true
	_event_progress.custom_minimum_size.y = 18.0
	_event_progress.add_theme_stylebox_override("background", _panel_style(Color("07172a"), Color("17496a")))
	_event_progress.add_theme_stylebox_override("fill", _panel_style(Color("10c9f4"), Color("37e9ff")))
	content.add_child(_event_progress)

	var actions := HBoxContainer.new()
	actions.add_theme_constant_override("separation", 8)
	var previous := _make_button("‹  PREVIOUS", false)
	previous.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	previous.pressed.connect(_step_event.bind(-1))
	_event_page = Label.new()
	_event_page.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_event_page.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_event_page.custom_minimum_size.x = 58.0
	_event_page.add_theme_color_override("font_color", Color("99ddf7"))
	_track_event_button = _make_button("TRACK EVENT", true)
	_track_event_button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_track_event_button.pressed.connect(_track_current_event)
	var next := _make_button("NEXT  ›", false)
	next.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	next.pressed.connect(_step_event.bind(1))
	actions.add_child(previous)
	actions.add_child(_event_page)
	actions.add_child(_track_event_button)
	actions.add_child(next)
	content.add_child(actions)
	_update_event_card()


func _open_events_panel() -> void:
	if is_instance_valid(_events_overlay):
		_transition_overlay("events", _events_overlay, _events_panel, true)
		_update_event_card()


func _close_events_panel() -> void:
	if is_instance_valid(_events_overlay):
		_transition_overlay("events", _events_overlay, _events_panel, false)


func _step_event(direction: int) -> void:
	_event_index = posmod(_event_index + direction, EVENT_CARDS.size())
	_update_event_card()


func _update_event_card() -> void:
	if not is_instance_valid(_event_title):
		return
	var card: Dictionary = EVENT_CARDS[_event_index]
	var accent: Color = card["accent"]
	_event_eyebrow.text = card["eyebrow"]
	_event_title.text = card["title"]
	_event_title.add_theme_color_override("font_color", accent.lightened(0.32))
	_event_description.text = card["description"]
	_event_reward.text = "✦  " + card["reward"]
	if _event_progress_tween != null and _event_progress_tween.is_running():
		_event_progress_tween.kill()
	_event_progress_tween = create_tween()
	_event_progress_tween.tween_property(_event_progress, "value", float(card["progress"]) * 100.0, 0.32).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	_event_page.text = "%d / %d" % [_event_index + 1, EVENT_CARDS.size()]
	_track_event_button.text = "✓  TRACKING" if _tracked_event_index == _event_index else "TRACK EVENT"
	_event_banner.add_theme_stylebox_override("panel", _panel_style(Color(0.015, 0.06, 0.13, 0.96), accent))
	_event_progress.add_theme_stylebox_override("fill", _panel_style(accent, accent.lightened(0.3)))


func _track_current_event() -> void:
	var card: Dictionary = EVENT_CARDS[_event_index]
	_tracked_event_index = -1 if _tracked_event_index == _event_index else _event_index
	_close_events_panel()
	_show_toast("%s: %s" % ["Stopped tracking" if _tracked_event_index < 0 else "Tracking", card["title"]])


func _build_missions_panel(parent: Control) -> void:
	_missions_overlay = Control.new()
	_missions_overlay.name = "MissionsPanel"
	_missions_overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_missions_overlay.visible = false
	_missions_overlay.mouse_filter = Control.MOUSE_FILTER_STOP
	parent.add_child(_missions_overlay)
	var dim := ColorRect.new()
	dim.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	dim.color = Color(0.005, 0.018, 0.048, 0.84)
	dim.mouse_filter = Control.MOUSE_FILTER_STOP
	_missions_overlay.add_child(dim)

	var panel := PanelContainer.new()
	panel.anchor_left = 0.5
	panel.anchor_right = 0.5
	panel.anchor_top = 0.5
	panel.anchor_bottom = 0.5
	panel.offset_left = -320.0
	panel.offset_right = 320.0
	panel.offset_top = -270.0
	panel.offset_bottom = 270.0
	panel.custom_minimum_size = Vector2(640.0, 540.0)
	panel.pivot_offset = Vector2(320.0, 270.0)
	panel.add_theme_stylebox_override("panel", _panel_style(Color(0.01, 0.045, 0.09, 0.98), Color("13bfff")))
	_missions_panel = panel
	_missions_overlay.add_child(panel)

	var content := VBoxContainer.new()
	content.add_theme_constant_override("separation", 8)
	panel.add_child(content)
	var header := HBoxContainer.new()
	var heading := Label.new()
	heading.text = "✦  MISSION CONTROL"
	heading.add_theme_font_size_override("font_size", 19)
	heading.add_theme_color_override("font_color", Color("eafaff"))
	heading.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	heading.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	heading.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var close := _make_button("✕  CLOSE", false)
	close.custom_minimum_size = Vector2(110.0, 34.0)
	close.pressed.connect(_close_missions_panel)
	header.add_child(heading)
	header.add_child(close)
	content.add_child(header)

	var tabs := HBoxContainer.new()
	tabs.add_theme_constant_override("separation", 8)
	_missions_daily_button = _make_button("DAILY  /  3", true)
	_missions_daily_button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_missions_daily_button.custom_minimum_size.y = 40.0
	_missions_daily_button.pressed.connect(_set_mission_period.bind("DAILY"))
	_missions_weekly_button = _make_button("WEEKLY  /  3", false)
	_missions_weekly_button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_missions_weekly_button.custom_minimum_size.y = 40.0
	_missions_weekly_button.pressed.connect(_set_mission_period.bind("WEEKLY"))
	tabs.add_child(_missions_daily_button)
	tabs.add_child(_missions_weekly_button)
	content.add_child(tabs)

	_missions_summary = Label.new()
	_missions_summary.add_theme_font_size_override("font_size", 10)
	_missions_summary.add_theme_color_override("font_color", Color("88dff8"))
	content.add_child(_missions_summary)

	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.custom_minimum_size.y = 340.0
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	content.add_child(scroll)
	_missions_list = VBoxContainer.new()
	_missions_list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_missions_list.add_theme_constant_override("separation", 8)
	scroll.add_child(_missions_list)

	var footer := Label.new()
	footer.text = "TODAY'S WORKOUT USES TWO BODY AREAS  ·  CAMERA STARTS WITH EACH TASK"
	footer.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	footer.add_theme_font_size_override("font_size", 9)
	footer.add_theme_color_override("font_color", Color("6ca3c1"))
	content.add_child(footer)
	_missions_footer = footer
	_set_mission_period("DAILY")


func _start_daily_workout() -> void:
	_set_mission_period("DAILY")
	_open_missions_panel()


func _get_today_body_parts() -> Array:
	var date := Time.get_date_dict_from_system()
	var day_index := maxi(0, int(date.get("day", 1)) - 1) % DAILY_BODY_SPLITS.size()
	return DAILY_BODY_SPLITS[day_index]


func _start_workout_task(body_part: String) -> void:
	_active_body_task = body_part
	_missions_overlay.visible = false
	_workout_title.text = "%s  /  LIVE TASK" % body_part
	_workout_subtitle.text = BODY_WORKOUTS[body_part]["subtitle"]
	_workout_status.text = "OPENING THE %s POSE TRACKER IN YOUR BROWSER…" % body_part
	_workout_timer_label.text = "TRACKER"
	_workout_score_label.text = "4-POSE CHALLENGE"
	_workout_overlay.visible = true
	_workout_overlay.modulate.a = 1.0
	_workout_panel.scale = Vector2.ONE
	var guide := _workout_camera_view.get_node_or_null("PoseGuide") as WorkoutPoseGuide
	if is_instance_valid(guide):
		guide.body_part = body_part
		guide.queue_redraw()
	_open_browser_pose_tracker()


func _open_browser_pose_tracker() -> void:
	var task_query := _active_body_task.to_lower()
	var tracker_url := "http://127.0.0.1:5173/?task=%s" % task_query
	var result := OS.shell_open(tracker_url)
	if result == OK:
		_workout_status.text = "POSE TRACKER OPENED  ·  ALLOW CAMERA IN THE BROWSER, THEN PRESS ENABLE CAMERA"
	else:
		_workout_status.text = "START THE BROWSER APP FIRST, THEN RETRY THE CAMERA TRACKER"
		_show_toast("Could not open the browser tracker")


func _close_workout_session() -> void:
	if is_instance_valid(_workout_overlay):
		_transition_overlay("workout", _workout_overlay, _workout_panel, false)
		_set_mission_period("DAILY")
		_open_missions_panel()


func _build_workout_panel(parent: Control) -> void:
	_workout_overlay = Control.new()
	_workout_overlay.name = "LiveWorkoutTask"
	_workout_overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_workout_overlay.visible = false
	_workout_overlay.mouse_filter = Control.MOUSE_FILTER_STOP
	parent.add_child(_workout_overlay)
	var dim := ColorRect.new()
	dim.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	dim.color = Color(0.003, 0.012, 0.034, 0.92)
	dim.mouse_filter = Control.MOUSE_FILTER_STOP
	_workout_overlay.add_child(dim)
	var panel := PanelContainer.new()
	panel.anchor_left = 0.5
	panel.anchor_right = 0.5
	panel.anchor_top = 0.5
	panel.anchor_bottom = 0.5
	panel.offset_left = -500.0
	panel.offset_right = 500.0
	panel.offset_top = -320.0
	panel.offset_bottom = 320.0
	panel.custom_minimum_size = Vector2(1000.0, 640.0)
	panel.pivot_offset = Vector2(500.0, 320.0)
	panel.add_theme_stylebox_override("panel", _panel_style(Color("061629"), Color("a83bea")))
	_workout_panel = panel
	_workout_overlay.add_child(panel)
	var content := VBoxContainer.new()
	content.add_theme_constant_override("separation", 8)
	panel.add_child(content)
	var header := HBoxContainer.new()
	var brand := Label.new()
	brand.text = "✦  CAMERA TRAINING BAY"
	brand.add_theme_font_size_override("font_size", 19)
	brand.add_theme_color_override("font_color", Color("f0a2ff"))
	brand.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	brand.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	header.add_child(brand)
	_workout_timer_label = Label.new()
	_workout_timer_label.text = "LIVE"
	_workout_timer_label.custom_minimum_size.x = 90.0
	_workout_timer_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_workout_timer_label.add_theme_font_size_override("font_size", 20)
	_workout_timer_label.add_theme_color_override("font_color", Color("ff63ef"))
	header.add_child(_workout_timer_label)
	var close := _make_button("✕  CLOSE", false)
	close.custom_minimum_size = Vector2(102.0, 34.0)
	close.pressed.connect(_close_workout_session)
	header.add_child(close)
	content.add_child(header)
	_workout_title = Label.new()
	_workout_title.text = "LEGS  /  LIVE TASK"
	_workout_title.add_theme_font_size_override("font_size", 14)
	_workout_title.add_theme_color_override("font_color", Color("e8faff"))
	content.add_child(_workout_title)
	_workout_subtitle = Label.new()
	_workout_subtitle.text = "LOWER BODY  /  STRENGTH"
	_workout_subtitle.add_theme_font_size_override("font_size", 10)
	_workout_subtitle.add_theme_color_override("font_color", Color("83def5"))
	content.add_child(_workout_subtitle)
	var columns := HBoxContainer.new()
	columns.add_theme_constant_override("separation", 10)
	columns.size_flags_vertical = Control.SIZE_EXPAND_FILL
	content.add_child(columns)
	var stage := PanelContainer.new()
	stage.custom_minimum_size = Vector2(650.0, 405.0)
	stage.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	stage.size_flags_vertical = Control.SIZE_EXPAND_FILL
	stage.add_theme_stylebox_override("panel", _panel_style(Color("050c1b"), Color("b341e2")))
	columns.add_child(stage)
	var stage_layout := VBoxContainer.new()
	stage_layout.add_theme_constant_override("separation", 4)
	stage.add_child(stage_layout)
	_workout_camera_view = CenterContainer.new()
	_workout_camera_view.name = "PoseGuideHost"
	_workout_camera_view.custom_minimum_size = Vector2(600.0, 340.0)
	_workout_camera_view.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_workout_camera_view.size_flags_vertical = Control.SIZE_EXPAND_FILL
	stage_layout.add_child(_workout_camera_view)
	var guide := WorkoutPoseGuide.new()
	guide.name = "PoseGuide"
	guide.body_part = _active_body_task
	guide.custom_minimum_size = Vector2(220.0, 260.0)
	guide.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	guide.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_workout_camera_view.add_child(guide)
	var camera_hint := Label.new()
	camera_hint.text = "LIVE CAMERA + POSE DETECTION RUN IN THE BROWSER TRACKER"
	camera_hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	camera_hint.add_theme_font_size_override("font_size", 9)
	camera_hint.add_theme_color_override("font_color", Color("78d9f4"))
	stage_layout.add_child(camera_hint)
	var side := VBoxContainer.new()
	side.custom_minimum_size.x = 290.0
	side.add_theme_constant_override("separation", 10)
	columns.add_child(side)
	var pose_card := PanelContainer.new()
	pose_card.add_theme_stylebox_override("panel", _panel_style(Color("091c32"), Color("208ac1")))
	side.add_child(pose_card)
	var pose_info := VBoxContainer.new()
	pose_info.add_theme_constant_override("separation", 8)
	pose_card.add_child(pose_info)
	var focus_heading := Label.new()
	focus_heading.text = "TODAY'S FOCUS"
	focus_heading.add_theme_font_size_override("font_size", 10)
	focus_heading.add_theme_color_override("font_color", Color("78d9f4"))
	pose_info.add_child(focus_heading)
	var moves := Label.new()
	moves.text = BODY_WORKOUTS[_active_body_task]["moves"]
	moves.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	moves.add_theme_font_size_override("font_size", 11)
	moves.add_theme_color_override("font_color", Color("e9f8ff"))
	pose_info.add_child(moves)
	_workout_score_label = Label.new()
	_workout_score_label.text = "4-POSE CHALLENGE"
	_workout_score_label.add_theme_font_size_override("font_size", 14)
	_workout_score_label.add_theme_color_override("font_color", Color("ffda4f"))
	pose_info.add_child(_workout_score_label)
	var privacy := Label.new()
	privacy.text = "CAMERA IS OFF IN GODOT. START THE TRACKER TO ENABLE CAMERA PERMISSION AND LIVE POSE MATCHING."
	privacy.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	privacy.add_theme_font_size_override("font_size", 9)
	privacy.add_theme_color_override("font_color", Color("a7b9c9"))
	side.add_child(privacy)
	_workout_status = Label.new()
	_workout_status.text = "START THE BROWSER APP, THEN OPEN THE CAMERA TRACKER."
	_workout_status.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_workout_status.add_theme_font_size_override("font_size", 10)
	_workout_status.add_theme_color_override("font_color", Color("79e9ff"))
	side.add_child(_workout_status)
	var actions := HBoxContainer.new()
	actions.add_theme_constant_override("separation", 8)
	content.add_child(actions)
	var open_tracker := _make_button("▣  OPEN LIVE CAMERA TRACKER", true)
	open_tracker.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	open_tracker.custom_minimum_size.y = 44.0
	open_tracker.add_theme_font_size_override("font_size", 12)
	open_tracker.pressed.connect(_open_browser_pose_tracker)
	actions.add_child(open_tracker)
	var back_to_tasks := _make_button("←  BACK TO TASKS", false)
	back_to_tasks.custom_minimum_size = Vector2(190.0, 44.0)
	back_to_tasks.pressed.connect(_close_workout_session)
	actions.add_child(back_to_tasks)


func _build_daily_body_cards() -> void:
	_today_body_parts = _get_today_body_parts()
	_missions_summary.text = "TODAY'S FOCUS  /  %s  +  %s  /  TWO TARGETED SESSIONS" % [_today_body_parts[0], _today_body_parts[1]]
	_missions_footer.text = "CHOOSE EITHER FOCUS  ·  CAMERA TRACKING OPENS WHEN A TASK STARTS"
	for part_index in range(_today_body_parts.size()):
		var body_part: String = _today_body_parts[part_index]
		var task: Dictionary = BODY_WORKOUTS[body_part]
		var accent := Color("11c9f4") if part_index == 0 else Color("ffba33")
		var card := PanelContainer.new()
		card.custom_minimum_size.y = 132.0
		card.add_theme_stylebox_override("panel", _panel_style(Color(0.018, 0.065, 0.115, 0.98), accent.darkened(0.2)))
		_missions_list.add_child(card)
		var layout := VBoxContainer.new()
		layout.add_theme_constant_override("separation", 4)
		card.add_child(layout)
		var top_row := HBoxContainer.new()
		var title := Label.new()
		title.text = "%s   %s" % [task["icon"], body_part]
		title.add_theme_font_size_override("font_size", 17)
		title.add_theme_color_override("font_color", accent.lightened(0.35))
		title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		top_row.add_child(title)
		var target := Label.new()
		target.text = task["target"]
		target.add_theme_font_size_override("font_size", 10)
		target.add_theme_color_override("font_color", Color("ecfaff"))
		target.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		top_row.add_child(target)
		layout.add_child(top_row)
		var subtitle := Label.new()
		subtitle.text = task["subtitle"]
		subtitle.add_theme_font_size_override("font_size", 9)
		subtitle.add_theme_color_override("font_color", Color("88dff8"))
		layout.add_child(subtitle)
		var moves := Label.new()
		moves.text = task["moves"]
		moves.add_theme_font_size_override("font_size", 10)
		moves.add_theme_color_override("font_color", Color("c4dce9"))
		moves.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		layout.add_child(moves)
		var start := _make_button("▶  START %s TASK" % body_part, part_index == 0)
		start.custom_minimum_size = Vector2(0.0, 36.0)
		start.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		start.add_theme_font_size_override("font_size", 11)
		start.pressed.connect(_start_workout_task.bind(body_part))
		layout.add_child(start)
		_daily_task_buttons.append(start)


func _open_missions_panel() -> void:
	if is_instance_valid(_missions_overlay):
		_transition_overlay("missions", _missions_overlay, _missions_panel, true)


func _close_missions_panel() -> void:
	if is_instance_valid(_missions_overlay):
		_transition_overlay("missions", _missions_overlay, _missions_panel, false)


func _set_mission_period(period: String) -> void:
	_missions_period = "WEEKLY" if period == "WEEKLY" else "DAILY"
	_set_button_highlight(_missions_daily_button, _missions_period == "DAILY")
	_set_button_highlight(_missions_weekly_button, _missions_period == "WEEKLY")
	if _missions_period == "WEEKLY":
		_missions_summary.text = "WEEKLY MISSIONS  /  SAMPLE OBJECTIVES FOR YOUR NEXT SESSION"
	_update_mission_cards()


func _update_mission_cards() -> void:
	if not is_instance_valid(_missions_list):
		return
	for child in _missions_list.get_children():
		_missions_list.remove_child(child)
		child.queue_free()
	_mission_track_buttons.clear()
	_mission_track_keys.clear()
	_daily_task_buttons.clear()
	if _missions_period == "DAILY":
		_build_daily_body_cards()
		return
	_missions_footer.text = "SAMPLE MISSION DATA  ·  TRACKING IS SESSION-ONLY"
	var missions: Array = MISSION_GROUPS[_missions_period]
	for index in range(missions.size()):
		var mission: Dictionary = missions[index]
		var key := "%s_%d" % [_missions_period.to_lower(), index]
		var accent: Color = mission["accent"]
		var card := PanelContainer.new()
		card.custom_minimum_size.y = 88.0
		card.add_theme_stylebox_override("panel", _panel_style(Color(0.018, 0.065, 0.115, 0.96), accent.darkened(0.25)))
		_missions_list.add_child(card)
		var layout := VBoxContainer.new()
		layout.add_theme_constant_override("separation", 3)
		card.add_child(layout)
		var top_row := HBoxContainer.new()
		var title := Label.new()
		title.text = mission["title"]
		title.add_theme_font_size_override("font_size", 13)
		title.add_theme_color_override("font_color", accent.lightened(0.3))
		title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		top_row.add_child(title)
		var track := _make_button("✓ TRACKING" if _tracked_missions.get(key, false) else "TRACK", bool(_tracked_missions.get(key, false)))
		track.custom_minimum_size = Vector2(112.0, 30.0)
		track.add_theme_font_size_override("font_size", 10)
		track.pressed.connect(_toggle_mission.bind(key))
		top_row.add_child(track)
		layout.add_child(top_row)
		var description := Label.new()
		description.text = mission["description"]
		description.add_theme_font_size_override("font_size", 10)
		description.add_theme_color_override("font_color", Color("b5d9e9"))
		layout.add_child(description)
		var detail_row := HBoxContainer.new()
		var detail := Label.new()
		detail.text = mission["detail"]
		detail.add_theme_font_size_override("font_size", 9)
		detail.add_theme_color_override("font_color", Color("88bfd7"))
		detail.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		detail_row.add_child(detail)
		var reward := Label.new()
		reward.text = "✦  " + str(mission["reward"])
		reward.add_theme_font_size_override("font_size", 10)
		reward.add_theme_color_override("font_color", Color("ffcf58"))
		detail_row.add_child(reward)
		layout.add_child(detail_row)
		var progress := ProgressBar.new()
		progress.min_value = 0.0
		progress.max_value = 100.0
		var target_progress := float(mission["progress"]) * 100.0
		progress.value = 0.0
		progress.show_percentage = false
		progress.custom_minimum_size.y = 8.0
		progress.add_theme_stylebox_override("background", _panel_style(Color("07172a"), Color("17496a")))
		progress.add_theme_stylebox_override("fill", _panel_style(accent, accent.lightened(0.25)))
		layout.add_child(progress)
		create_tween().tween_property(progress, "value", target_progress, 0.38).set_delay(float(index) * 0.06).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
		_mission_track_buttons.append(track)
		_mission_track_keys.append(key)


func _toggle_mission(key: String) -> void:
	_tracked_missions[key] = not bool(_tracked_missions.get(key, false))
	for index in range(_mission_track_buttons.size()):
		var tracked: bool = bool(_tracked_missions.get(_mission_track_keys[index], false))
		var button := _mission_track_buttons[index]
		button.text = "✓ TRACKING" if tracked else "TRACK"
		_set_button_highlight(button, tracked)
		if _mission_track_keys[index] == key:
			_missions_summary.text = "%s  /  %s" % ["MISSION TRACKED" if tracked else "TRACKING REMOVED", key.replace("_", " ").to_upper()]


func _transition_overlay(key: String, overlay: Control, panel: Control, opening: bool) -> void:
	if _overlay_tweens.has(key):
		var active_tween: Tween = _overlay_tweens[key]
		if active_tween.is_running():
			active_tween.kill()
	if opening:
		overlay.visible = true
		overlay.modulate.a = 0.0
		panel.scale = Vector2(0.96, 0.96)
	if not _motion_enabled:
		overlay.modulate.a = 1.0 if opening else 0.0
		panel.scale = Vector2.ONE
		overlay.visible = opening
		return
	var tween := create_tween().set_parallel(true)
	_overlay_tweens[key] = tween
	tween.tween_property(overlay, "modulate:a", 1.0 if opening else 0.0, 0.2).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	tween.tween_property(panel, "scale", Vector2.ONE if opening else Vector2(0.97, 0.97), 0.24).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT if opening else Tween.EASE_IN)
	if not opening:
		tween.finished.connect(func() -> void:
			if is_instance_valid(overlay):
				overlay.visible = false
		)


func _build_character_showcase(parent: Control) -> void:
	_showcase_overlay = Control.new()
	_showcase_overlay.name = "CharacterShowcase"
	_showcase_overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_showcase_overlay.mouse_filter = Control.MOUSE_FILTER_PASS
	_showcase_overlay.visible = false
	parent.add_child(_showcase_overlay)

	var dim := ColorRect.new()
	dim.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	dim.color = Color(0.008, 0.025, 0.065, 0.9)
	dim.mouse_filter = Control.MOUSE_FILTER_PASS
	_showcase_overlay.add_child(dim)

	var panel := PanelContainer.new()
	panel.anchor_left = 0.5
	panel.anchor_right = 0.5
	panel.anchor_top = 0.5
	panel.anchor_bottom = 0.5
	panel.offset_left = -286.0
	panel.offset_right = 286.0
	panel.offset_top = -212.0
	panel.offset_bottom = 212.0
	panel.custom_minimum_size = Vector2(572.0, 424.0)
	panel.pivot_offset = Vector2(286.0, 212.0)
	panel.add_theme_stylebox_override("panel", _panel_style(Color(0.015, 0.055, 0.105, 0.97), Color("13bfff")))
	_showcase_panel = panel
	_showcase_overlay.add_child(panel)

	var content := VBoxContainer.new()
	content.add_theme_constant_override("separation", 10)
	panel.add_child(content)
	var heading := Label.new()
	heading.text = "ATHLETE SHOWCASE  /  SELECT YOUR AVATAR"
	heading.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	heading.add_theme_font_size_override("font_size", 19)
	heading.add_theme_color_override("font_color", Color("eafaff"))
	content.add_child(heading)
	_showcase_name = Label.new()
	_showcase_name.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_showcase_name.add_theme_font_size_override("font_size", 27)
	_showcase_name.add_theme_color_override("font_color", Color("ffcf58"))
	content.add_child(_showcase_name)
	_showcase_role = Label.new()
	_showcase_role.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_showcase_role.add_theme_font_size_override("font_size", 12)
	_showcase_role.add_theme_color_override("font_color", Color("83dffb"))
	content.add_child(_showcase_role)
	_showcase_appearance_label = Label.new()
	_showcase_appearance_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_showcase_appearance_label.add_theme_font_size_override("font_size", 11)
	_showcase_appearance_label.add_theme_color_override("font_color", Color("85dcff"))
	content.add_child(_showcase_appearance_label)

	var choice_row := HBoxContainer.new()
	choice_row.add_theme_constant_override("separation", 10)
	_showcase_male_choice = _make_button("♂  REMY", _avatar_style == 0)
	_showcase_male_choice.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_showcase_male_choice.custom_minimum_size.y = 42.0
	_showcase_male_choice.pressed.connect(_preview_athlete.bind(0))
	choice_row.add_child(_showcase_male_choice)
	_showcase_female_choice = _make_button("♀  CH02", _avatar_style == 1)
	_showcase_female_choice.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_showcase_female_choice.custom_minimum_size.y = 42.0
	_showcase_female_choice.pressed.connect(_preview_athlete.bind(1))
	choice_row.add_child(_showcase_female_choice)
	content.add_child(choice_row)

	var appearance_row := HBoxContainer.new()
	appearance_row.add_theme_constant_override("separation", 7)
	_showcase_preset_buttons.clear()
	for index in range(APPEARANCE_NAMES.size()):
		var preset := _make_button(APPEARANCE_NAMES[index], index == _appearance_style)
		preset.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		preset.custom_minimum_size = Vector2(0.0, 38.0)
		preset.add_theme_font_size_override("font_size", 10)
		preset.pressed.connect(_set_appearance.bind(index))
		appearance_row.add_child(preset)
		_showcase_preset_buttons.append(preset)
	content.add_child(appearance_row)

	var nav_row := HBoxContainer.new()
	nav_row.add_theme_constant_override("separation", 7)
	var previous := _make_button("‹  PREVIOUS", false)
	previous.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	previous.pressed.connect(_step_showcase.bind(-1))
	nav_row.add_child(previous)
	var rotate_left := _make_button("↶", false)
	rotate_left.custom_minimum_size.x = 54.0
	rotate_left.pressed.connect(_rotate_showcase.bind(-1.0))
	nav_row.add_child(rotate_left)
	var rotate_right := _make_button("↷", false)
	rotate_right.custom_minimum_size.x = 54.0
	rotate_right.pressed.connect(_rotate_showcase.bind(1.0))
	nav_row.add_child(rotate_right)
	var next := _make_button("NEXT  ›", false)
	next.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	next.pressed.connect(_step_showcase.bind(1))
	nav_row.add_child(next)
	content.add_child(nav_row)

	var view_row := HBoxContainer.new()
	view_row.alignment = BoxContainer.ALIGNMENT_CENTER
	view_row.add_theme_constant_override("separation", 8)
	var zoom_out := _make_button("−  ZOOM", false)
	zoom_out.pressed.connect(_zoom_by.bind(0.8))
	view_row.add_child(zoom_out)
	var reset := _make_button("RESET VIEW", false)
	reset.pressed.connect(_reset_camera)
	view_row.add_child(reset)
	var zoom_in := _make_button("ZOOM  +", false)
	zoom_in.pressed.connect(_zoom_by.bind(-0.8))
	view_row.add_child(zoom_in)
	content.add_child(view_row)

	var action_row := HBoxContainer.new()
	action_row.add_theme_constant_override("separation", 8)
	var back := _make_button("BACK", false)
	back.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	back.pressed.connect(_close_character_showcase.bind(false))
	action_row.add_child(back)
	var select := _make_button("✓  CONFIRM ATHLETE", true)
	select.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	select.custom_minimum_size.y = 42.0
	select.pressed.connect(_close_character_showcase.bind(true))
	action_row.add_child(select)
	content.add_child(action_row)
	_update_showcase_labels()


func _make_docked_panel(parent: Control, anchor_left: float, anchor_right: float, anchor_top: float, anchor_bottom: float, left: float, right: float, top: float, bottom: float, accent: Color) -> PanelContainer:
	var panel := PanelContainer.new()
	panel.anchor_left = anchor_left
	panel.anchor_right = anchor_right
	panel.anchor_top = anchor_top
	panel.anchor_bottom = anchor_bottom
	panel.offset_left = left
	panel.offset_right = right
	panel.offset_top = top
	panel.offset_bottom = bottom
	panel.add_theme_stylebox_override("panel", _panel_style(Color(0.015, 0.055, 0.105, 0.88), accent))
	parent.add_child(panel)
	return panel


func _add_panel_heading(parent: VBoxContainer, caption: String, tint: Color) -> void:
	var heading := Label.new()
	heading.text = caption
	heading.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	heading.add_theme_font_size_override("font_size", 12)
	heading.add_theme_color_override("font_color", tint)
	parent.add_child(heading)


func _show_toast(message: String) -> void:
	if not is_instance_valid(_toast_label):
		return
	_toast_generation += 1
	var current_generation := _toast_generation
	if _toast_tween != null and _toast_tween.is_running():
		_toast_tween.kill()
	_toast_label.text = "✦  " + message
	_toast_label.visible = true
	if _motion_enabled:
		_toast_label.modulate.a = 0.0
		_toast_tween = create_tween()
		_toast_tween.tween_property(_toast_label, "modulate:a", 1.0, 0.12).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	await get_tree().create_timer(1.8).timeout
	if current_generation != _toast_generation or not is_instance_valid(_toast_label):
		return
	if _motion_enabled:
		_toast_tween = create_tween()
		_toast_tween.tween_property(_toast_label, "modulate:a", 0.0, 0.16).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN)
		await get_tree().create_timer(0.18).timeout
	if current_generation == _toast_generation and is_instance_valid(_toast_label):
		_toast_label.visible = false


func _select_top_tab(tab: Button, tab_name: String) -> void:
	_set_button_highlight(_active_top_tab, false)
	_active_top_tab = tab
	_set_button_highlight(_active_top_tab, true)
	_show_toast("%s panel selected" % tab_name)


func _set_button_highlight(button: Button, highlighted: bool) -> void:
	if not is_instance_valid(button):
		return
	button.add_theme_color_override("font_color", Color("07111f") if highlighted else Color("d9f4ff"))
	button.add_theme_stylebox_override(
		"normal",
		_panel_style(Color("ffc13d") if highlighted else Color(0.035, 0.13, 0.22, 0.95), Color("ffe27b") if highlighted else Color("268cff"))
	)


func _make_button(caption: String, highlighted: bool) -> Button:
	var button := Button.new()
	button.text = caption
	button.custom_minimum_size = Vector2(132.0 if highlighted else 112.0, 34.0)
	button.focus_mode = Control.FOCUS_ALL
	button.add_theme_font_size_override("font_size", 13)
	button.add_theme_color_override("font_color", Color("07111f") if highlighted else Color("d9f4ff"))
	button.add_theme_color_override("font_hover_color", Color("ffffff"))
	var normal := _panel_style(Color("ffc13d") if highlighted else Color(0.035, 0.13, 0.22, 0.95), Color("ffe27b") if highlighted else Color("268cff"))
	button.add_theme_stylebox_override("normal", normal)
	button.add_theme_stylebox_override("hover", _panel_style(Color("ffda69") if highlighted else Color(0.06, 0.22, 0.34, 0.98), Color("d7f7ff")))
	button.add_theme_stylebox_override("pressed", _panel_style(Color("f0a92b") if highlighted else Color(0.025, 0.1, 0.18, 0.98), Color("ffba33")))
	button.add_theme_stylebox_override("focus", _panel_style(Color(0.05, 0.15, 0.23, 0.98), Color("ffdf69")))
	button.mouse_entered.connect(_animate_button.bind(button, Vector2(1.025, 1.025)))
	button.mouse_exited.connect(_animate_button.bind(button, Vector2.ONE))
	button.focus_entered.connect(_animate_button.bind(button, Vector2(1.025, 1.025)))
	button.focus_exited.connect(_animate_button.bind(button, Vector2.ONE))
	button.button_down.connect(_animate_button.bind(button, Vector2(0.975, 0.975)))
	button.button_up.connect(_restore_button_feedback.bind(button))
	return button


func _animate_button(button: Button, target_scale: Vector2) -> void:
	if not is_instance_valid(button):
		return
	var tween_key := button.get_instance_id()
	if _button_tweens.has(tween_key):
		var old_tween: Tween = _button_tweens[tween_key]
		if old_tween.is_running():
			old_tween.kill()
	if not _motion_enabled:
		button.scale = Vector2.ONE
		return
	button.pivot_offset = button.size * 0.5
	var tween := create_tween()
	_button_tweens[tween_key] = tween
	tween.tween_property(button, "scale", target_scale, 0.11).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	tween.finished.connect(func() -> void:
		if _button_tweens.get(tween_key) == tween:
			_button_tweens.erase(tween_key)
	)


func _restore_button_feedback(button: Button) -> void:
	var target := Vector2(1.025, 1.025) if button.is_hovered() or button.has_focus() else Vector2.ONE
	_animate_button(button, target)


func _panel_style(fill: Color, border: Color) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = fill
	style.border_color = border
	style.set_border_width_all(1)
	style.set_corner_radius_all(6)
	style.content_margin_left = 12.0
	style.content_margin_right = 12.0
	style.content_margin_top = 7.0
	style.content_margin_bottom = 7.0
	return style


func _add_mesh(parent: Node3D, mesh: Mesh, material: Material, position: Vector3) -> MeshInstance3D:
	var instance := MeshInstance3D.new()
	instance.mesh = mesh
	instance.material_override = material
	instance.position = position
	parent.add_child(instance)
	return instance


func _add_box(parent: Node3D, size: Vector3, material: Material, position: Vector3) -> MeshInstance3D:
	var mesh := BoxMesh.new()
	mesh.size = size
	return _add_mesh(parent, mesh, material, position)


func _add_cylinder(
	parent: Node3D,
	radius: float,
	height: float,
	material: Material,
	position: Vector3,
	segments: int = 32
) -> MeshInstance3D:
	var mesh := CylinderMesh.new()
	mesh.top_radius = radius
	mesh.bottom_radius = radius
	mesh.height = height
	mesh.radial_segments = segments
	return _add_mesh(parent, mesh, material, position)


func _add_capsule(parent: Node3D, radius: float, height: float, material: Material, position: Vector3) -> MeshInstance3D:
	var mesh := CapsuleMesh.new()
	mesh.radius = radius
	mesh.height = height
	mesh.radial_segments = 12
	mesh.rings = 6
	return _add_mesh(parent, mesh, material, position)


func _add_sphere(parent: Node3D, radius: float, material: Material, position: Vector3) -> MeshInstance3D:
	var mesh := SphereMesh.new()
	mesh.radius = radius
	mesh.height = radius * 2.0
	mesh.radial_segments = 16
	mesh.rings = 8
	return _add_mesh(parent, mesh, material, position)


func _add_torus(parent: Node3D, radius: float, thickness: float, material: Material, position: Vector3) -> MeshInstance3D:
	var mesh := TorusMesh.new()
	mesh.inner_radius = radius - thickness * 0.5
	mesh.outer_radius = radius + thickness * 0.5
	mesh.rings = 48
	mesh.ring_segments = 8
	var instance := _add_mesh(parent, mesh, material, position)
	return instance
