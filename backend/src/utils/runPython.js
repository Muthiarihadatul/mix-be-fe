const { spawn } = require("child_process");

function runPython(scriptPath, args = []) {
	return new Promise((resolve, reject) => {
		const process = spawn("python", [scriptPath, ...args]);

		let output = "";
		let error = "";

		process.stdout.on("data", (data) => {
			output += data.toString();
		});

		process.stderr.on("data", (data) => {
			error += data.toString();
		});

		process.on("close", (code) => {
			if (code !== 0) {
				reject(new Error(error));
			} else {
				resolve(output);
			}
		});
	});
}

module.exports = { runPython };
