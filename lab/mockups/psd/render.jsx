// Photoshop side of run.mjs. It is given JOB (see jobs.mjs, with file paths
// filled in), works on a copy of the mockup, and closes every document it opened
// without saving the mockup. Documents that were already open are left alone.
// Evaluates to 'ok' or 'error: …' followed by anything it could not find.

(function () {
	var OUT_W = 2400;
	var OUT_H = 1350;
	var opened = [];
	var notes = [];
	var result = '';
	var before = app.documents.length ? app.activeDocument : null;
	var dialogs = app.displayDialogs;
	var units = app.preferences.rulerUnits;
	app.displayDialogs = DialogModes.NO;
	app.preferences.rulerUnits = Units.PIXELS;

	function trim(s) {
		return String(s).replace(/^\s+|\s+$/g, '');
	}

	/** The layer of that name; where several share it, the one that shows. */
	function child(parent, name) {
		var first = null;
		for (var i = 0; i < parent.layers.length; i++) {
			var layer = parent.layers[i];
			if (trim(layer.name) !== trim(name)) continue;
			if (layer.visible) return layer;
			first = first || layer;
		}
		return first;
	}

	function find(doc, path) {
		var at = doc;
		for (var i = 0; i < path.length && at; i++) at = child(at, path[i]);
		if (!at) notes.push('missing layer ' + path.join(' > '));
		return at;
	}

	function walk(parent, visit) {
		for (var i = 0; i < parent.layers.length; i++) {
			var layer = parent.layers[i];
			if (layer.typename === 'LayerSet') {
				var found = walk(layer, visit);
				if (found) return found;
			} else if (visit(layer)) return layer;
		}
		return null;
	}

	/**
	 * Selecting a hidden layer by script shows it, so the visibility of every
	 * layer is noted on opening and put back before the picture is taken.
	 */
	function visibility(parent, into) {
		into = into || [];
		for (var i = 0; i < parent.layers.length; i++) {
			var layer = parent.layers[i];
			into.push([layer, layer.visible]);
			if (layer.typename === 'LayerSet') visibility(layer, into);
		}
		return into;
	}

	function restore(doc, noted) {
		app.activeDocument = doc;
		for (var i = 0; i < noted.length; i++)
			if (noted[i][0].visible !== noted[i][1]) noted[i][0].visible = noted[i][1];
	}

	function contentId(layer) {
		if (layer.kind !== LayerKind.SMARTOBJECT) return '';
		var ref = new ActionReference();
		ref.putIdentifier(charIDToTypeID('Lyr '), layer.id);
		var info = executeActionGet(ref);
		var more = stringIDToTypeID('smartObjectMore');
		return info.hasKey(more) ? info.getObjectValue(more).getString(stringIDToTypeID('ID')) : '';
	}

	function rgb(hex) {
		var c = new ActionDescriptor();
		c.putDouble(charIDToTypeID('Rd  '), parseInt(hex.substr(1, 2), 16));
		c.putDouble(charIDToTypeID('Grn '), parseInt(hex.substr(3, 2), 16));
		c.putDouble(charIDToTypeID('Bl  '), parseInt(hex.substr(5, 2), 16));
		var solid = new ActionDescriptor();
		solid.putObject(charIDToTypeID('Clr '), charIDToTypeID('RGBC'), c);
		return solid;
	}

	function setFill(doc, layer, hex) {
		app.activeDocument = doc;
		doc.activeLayer = layer;
		var ref = new ActionReference();
		ref.putEnumerated(stringIDToTypeID('contentLayer'), charIDToTypeID('Ordn'), charIDToTypeID('Trgt'));
		var d = new ActionDescriptor();
		d.putReference(charIDToTypeID('null'), ref);
		d.putObject(charIDToTypeID('T   '), stringIDToTypeID('solidColorLayer'), rgb(hex));
		executeAction(charIDToTypeID('setd'), d, DialogModes.NO);
	}

	function addFill(doc, above, spec) {
		app.activeDocument = doc;
		doc.activeLayer = above;
		var ref = new ActionReference();
		ref.putClass(stringIDToTypeID('contentLayer'));
		var d = new ActionDescriptor();
		d.putReference(charIDToTypeID('null'), ref);
		var layer = new ActionDescriptor();
		layer.putObject(charIDToTypeID('Type'), stringIDToTypeID('solidColorLayer'), rgb(spec.color));
		d.putObject(charIDToTypeID('Usng'), stringIDToTypeID('contentLayer'), layer);
		executeAction(charIDToTypeID('Mk  '), d, DialogModes.NO);
		doc.activeLayer.blendMode = BlendMode[spec.blend || 'NORMAL'];
		if (spec.clip) doc.activeLayer.grouped = true;
	}

	/** Switches and colours layers inside a smart object's content. */
	function adjust(doc, spec) {
		if (!spec) return;
		app.activeDocument = doc;
		var i, layer;
		for (i = 0; i < (spec.show || []).length; i++)
			if ((layer = find(doc, spec.show[i]))) layer.visible = true;
		for (i = 0; i < (spec.fill || []).length; i++)
			if ((layer = find(doc, spec.fill[i][0]))) setFill(doc, layer, spec.fill[i][1]);
		for (i = 0; i < (spec.blend || []).length; i++)
			if ((layer = find(doc, spec.blend[i][0]))) layer.blendMode = BlendMode[spec.blend[i][1]];
		for (i = 0; i < (spec.hide || []).length; i++)
			if ((layer = find(doc, spec.hide[i]))) layer.visible = false;
	}

	/** Opens the content of the smart object with this id; returns its document. */
	function openContent(doc, id) {
		app.activeDocument = doc;
		var layer = walk(doc, function (l) {
			return contentId(l).indexOf(id) === 0;
		});
		if (!layer) {
			notes.push('missing content ' + id);
			return null;
		}
		doc.activeLayer = layer;
		executeAction(stringIDToTypeID('placedLayerEditContents'), new ActionDescriptor(), DialogModes.NO);
		var content = app.activeDocument;
		if (content === doc) throw new Error('content did not open: ' + id);
		opened.push(content);
		return content;
	}

	/** Lays the artwork over a content document, in place of what it held. */
	function paint(content, file) {
		var art = app.open(new File(file));
		opened.push(art);
		var from = art.activeLayer.bounds;
		app.activeDocument = art;
		var layer = art.activeLayer.duplicate(content, ElementPlacement.PLACEATBEGINNING);
		art.close(SaveOptions.DONOTSAVECHANGES);
		opened.pop();
		app.activeDocument = content;
		var top = content.layers[0];
		var to = top.bounds;
		top.translate(from[0].value - to[0].value, from[1].value - to[1].value);
		for (var i = 1; i < content.layers.length; i++) content.layers[i].visible = false;
		top.visible = true;
	}

	/** Saving a content document updates the mockup in memory only. */
	function keep(content) {
		app.activeDocument = content;
		content.close(SaveOptions.SAVECHANGES);
		opened.pop();
	}

	try {
		var doc = app.open(new File(JOB.file));
		opened.push(doc);

		for (var i = doc.layers.length - 1; i >= 0; i--)
			if (/delete (this layer|me)/i.test(doc.layers[i].name)) doc.layers[i].visible = false;
		var shown = visibility(doc);

		var nested = {};
		for (var key in JOB.art) {
			var parts = key.split('>');
			if (parts.length === 2) {
				(nested[parts[0]] = nested[parts[0]] || []).push([parts[1], JOB.art[key]]);
				continue;
			}
			var content = openContent(doc, key);
			if (!content) continue;
			paint(content, JOB.art[key]);
			keep(content);
		}
		for (var outerId in nested) {
			var outer = openContent(doc, outerId);
			if (!outer) continue;
			var inside = visibility(outer);
			for (var n = 0; n < nested[outerId].length; n++) {
				var inner = openContent(outer, nested[outerId][n][0]);
				if (!inner) continue;
				paint(inner, nested[outerId][n][1]);
				keep(inner);
			}
			restore(outer, inside);
			adjust(outer, (JOB.within || {})[outerId]);
			keep(outer);
		}

		app.activeDocument = doc;
		var f = JOB.fill || [];
		for (var j = 0; j < f.length; j++) {
			var layer = find(doc, f[j][0]);
			if (layer) setFill(doc, layer, f[j][1]);
		}
		var extra = JOB.add || [];
		for (var k = 0; k < extra.length; k++) {
			var above = find(doc, extra[k].above);
			if (above) addFill(doc, above, extra[k]);
		}

		restore(doc, shown);
		var off = JOB.hide || [];
		for (var o = 0; o < off.length; o++) {
			var hidden = find(doc, off[o]);
			if (hidden) hidden.visible = false;
		}
		doc.flatten();
		if (doc.bitsPerChannel !== BitsPerChannelType.EIGHT) doc.bitsPerChannel = BitsPerChannelType.EIGHT;
		doc.convertProfile('sRGB IEC61966-2.1', Intent.RELATIVECOLORIMETRIC, true, false);
		// A portrait subject: the canvas grows sideways to 16:9 first, in its corner colour.
		if (JOB.pad) {
			// The colour of the corner, so that the new margin does not show.
			var sampler = doc.colorSamplers.add([UnitValue(10, 'px'), UnitValue(10, 'px')]);
			app.backgroundColor = sampler.color;
			sampler.remove();
			doc.resizeCanvas(
				UnitValue((doc.height.value * OUT_W) / OUT_H, 'px'),
				doc.height,
				AnchorPosition.MIDDLECENTER
			);
		}
		var crop = JOB.crop || {};
		var w = doc.width.value;
		var h = doc.height.value;
		var cw = w * (crop.zoom || 1);
		var ch = (cw * OUT_H) / OUT_W;
		if (ch > h) {
			ch = h;
			cw = (ch * OUT_W) / OUT_H;
		}
		var left = (w - cw) * (crop.x === undefined ? 0.5 : crop.x);
		var upper = (h - ch) * (crop.y === undefined ? 0.5 : crop.y);
		doc.crop([left, upper, left + cw, upper + ch]);
		doc.resizeImage(UnitValue(OUT_W, 'px'), UnitValue(OUT_H, 'px'), 72, ResampleMethod.BICUBICSHARPER);
		var jpeg = new JPEGSaveOptions();
		jpeg.quality = 12;
		jpeg.embedColorProfile = false;
		doc.saveAs(new File(JOB.out), jpeg, true, Extension.LOWERCASE);
		result = 'ok ' + notes.join('; ');
	} catch (e) {
		result = 'error: ' + e.message + ' (line ' + e.line + ') ' + notes.join('; ');
	} finally {
		for (var q = opened.length - 1; q >= 0; q--) {
			try {
				opened[q].close(SaveOptions.DONOTSAVECHANGES);
			} catch (ignore) {}
		}
		if (before) app.activeDocument = before;
		app.displayDialogs = dialogs;
		app.preferences.rulerUnits = units;
	}
	// Returned out here: ExtendScript loses a value returned from inside try/finally.
	return result;
})();
