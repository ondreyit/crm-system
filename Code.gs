/**
 * CRM System - Google Apps Script
 * Простой скрипт для добавления лидов в Google Sheets
 */

// Функция для обработки GET запросов от веб-формы
function doGet(e) {
  try {
    const companyName = e.parameter.companyName;
    const contactPerson = e.parameter.contactPerson;
    const email = e.parameter.email;
    const phone = e.parameter.phone;
    const source = e.parameter.source;
    const status = e.parameter.status;
    const value = e.parameter.value;
    const notes = e.parameter.notes;
    
    const result = addLead(companyName, contactPerson, email, phone, source, status, value, notes);
    
    return ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({
        success: false,
        message: 'Ошибка: ' + error.toString()
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Функция для добавления лида
function addLead(companyName, contactPerson, email, phone, source, status, value, notes) {
  try {
    // Получаем активную таблицу
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    
    // Получаем или создаем лист Pipeline
    let sheet = spreadsheet.getSheetByName('Pipeline');
    if (!sheet) {
      sheet = spreadsheet.insertSheet('Pipeline');
      // Добавляем заголовки
      sheet.getRange(1, 1, 1, 10).setValues([
        ['Компания', 'Контактное лицо', 'Email', 'Телефон', 'Источник', 'Статус', 'Стоимость', 'Примечания', 'Дата создания', 'Время создания']
      ]);
      // Форматируем заголовки
      sheet.getRange(1, 1, 1, 10).setFontWeight('bold').setBackground('#4285f4').setFontColor('white');
    }
    
    // Подготавливаем данные для записи
    const now = new Date();
    const rowData = [
      companyName || '',
      contactPerson || '',
      email || '',
      phone || '',
      source || '',
      status || 'Новый',
      value || '',
      notes || '',
      Utilities.formatDate(now, Session.getScriptTimeZone(), 'dd.MM.yyyy'),
      Utilities.formatDate(now, Session.getScriptTimeZone(), 'HH:mm')
    ];
    
    // Добавляем данные в конец таблицы
    sheet.appendRow(rowData);
    
    // Автоматически форматируем новую строку
    const lastRow = sheet.getLastRow();
    const range = sheet.getRange(lastRow, 1, 1, 10);
    
    // Чередующиеся цвета строк
    if (lastRow % 2 === 0) {
      range.setBackground('#f8f9fa');
    }
    
    // Форматирование числового поля
    if (value) {
      sheet.getRange(lastRow, 7).setNumberFormat('#,##0"₽"');
    }
    
    return {
      success: true,
      message: 'Лид успешно добавлен в Google Sheets!',
      leadId: lastRow
    };
    
  } catch (error) {
    console.error('Ошибка при сохранении лида:', error);
    return {
      success: false,
      message: 'Ошибка при сохранении: ' + error.toString()
    };
  }
}

// Функция для тестирования
function testAddLead() {
  const result = addLead(
    'Тестовая компания',
    'Иван Тестов',
    'test@example.com',
    '+7 (999) 123-45-67',
    'Сайт',
    'Новый',
    '50000',
    'Тестовый лид'
  );
  console.log(result);
  return result;
}
