using System;
using System.Collections.Concurrent;
using System.Text.Json;                
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http.Json;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using TaskApi.Models;


var builder = WebApplication.CreateBuilder(args);

// Enable CORS for React frontend later
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowLocal", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

builder.Services.Configure<JsonOptions>(options =>
{
    options.SerializerOptions.PropertyNamingPolicy = null;
});

var app = builder.Build();

app.UseCors("AllowLocal");

// In-memory store
var store = new ConcurrentDictionary<Guid, TaskItem>();

// GET /api/tasks
app.MapGet("/api/tasks", () => Results.Ok(store.Values));

// POST /api/tasks
app.MapPost("/api/tasks", (TaskItem task) =>
{
    if (string.IsNullOrWhiteSpace(task.Description))
        return Results.BadRequest(new { message = "Description required" });

    var newTask = new TaskItem
    {
        Description = task.Description,
        IsCompleted = task.IsCompleted
    };
    store[newTask.Id] = newTask;
    return Results.Created($"/api/tasks/{newTask.Id}", newTask);
});

// PUT /api/tasks/{id}
// Add using at top if not present:


// GET single task by id (optional but useful)
app.MapGet("/api/tasks/{id:guid}", (Guid id) =>
{
    if (!store.ContainsKey(id))
        return Results.NotFound();
    return Results.Ok(store[id]);
});

// PUT update task — return updated object
app.MapPut("/api/tasks/{id:guid}", (Guid id, TaskItem updated) =>
{
    Console.WriteLine($"PUT called for id: {id}");
    Console.WriteLine("Incoming payload: " + JsonSerializer.Serialize(updated));

    if (!store.ContainsKey(id))
    {
        Console.WriteLine("-> NotFound");
        return Results.NotFound();
    }

    var existing = store[id];
    existing.Description = updated.Description;
    existing.IsCompleted = updated.IsCompleted;
    store[id] = existing;

    Console.WriteLine("After update: " + JsonSerializer.Serialize(existing));
    return Results.Ok(existing); // return 200 + JSON of updated task
});


// DELETE /api/tasks/{id}
app.MapDelete("/api/tasks/{id:guid}", (Guid id) =>
{
    if (!store.TryRemove(id, out _))
        return Results.NotFound();

    return Results.NoContent();
});

app.Run();
